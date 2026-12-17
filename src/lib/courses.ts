import { getCollection, type CollectionEntry } from 'astro:content';

export type Course = CollectionEntry<'courses'>;
export type Section = Course['data']['sections'][number];
export type Exam = Course['data']['exams'][number];
export type Note = CollectionEntry<'notes'>;

/* ---------- URLs ---------- */

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Builds a link inside the site, respecting the deploy base path. */
export function href(...parts: (string | undefined)[]): string {
  const path = parts.filter(Boolean).join('/');
  return path ? `${BASE}/${path}/` : `${BASE}/`;
}

/* ---------- Courses and sections ---------- */

/** Every course that has a page, current and completed. */
export async function getCourses(): Promise<Course[]> {
  const all = await getCollection('courses', (c) => !c.data.hidden);
  return all.sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}

/** Courses on the home page grid: everything not listed in courses/completed.yaml. */
export async function getCurrentCourses(): Promise<Course[]> {
  const done = new Set((await getCompleted()).flatMap((s) => s.courses.map((c) => c.course?.id)));
  return (await getCourses()).filter((c) => !done.has(c.id));
}

/* ---------- Completed courses ---------- */

export interface CompletedSemester {
  id: string;
  title: string;
  term?: string;
  ects: number;
  courses: { title: string; ects: number; course?: Course }[];
}

export async function getCompleted(): Promise<CompletedSemester[]> {
  const semesters = await getCollection('completed');
  const pages = new Map((await getCollection('courses')).map((c) => [c.id, c]));
  return semesters
    .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }))
    .map(({ id, data }) => {
      const courses = data.courses.map(({ title, ects, course }) => {
        if (course && !pages.has(course)) {
          throw new Error(`courses/completed.yaml: "${title}" links to course "${course}", but courses/${course}/course.yaml does not exist.`);
        }
        return { title, ects, course: course ? pages.get(course) : undefined };
      });
      return { id, title: data.title, term: data.term, ects: courses.reduce((sum, c) => sum + c.ects, 0), courses };
    });
}

/** The semester a course was completed in, if it is listed in courses/completed.yaml. */
export async function completedIn(courseId: string): Promise<CompletedSemester | undefined> {
  return (await getCompleted()).find((s) => s.courses.some((c) => c.course?.id === courseId));
}

/* ---------- Notes ---------- */

/** "week-02-recursion" -> "Recursion"; "linked-lists" -> "Linked lists". */
export function humanize(name: string): string {
  const cleaned = name
    .replace(/^(week|lecture|lec|w)[-_ ]?\d+[-_ ]*/i, '')
    .replace(/^\d+[-_ ]+/, '')
    .replace(/[-_]+/g, ' ')
    .trim();
  const text = cleaned || name.replace(/[-_]+/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function noteParts(note: Note) {
  const [course, section, ...rest] = note.id.split('/');
  return { course, section, slug: rest.join('/') };
}

export const noteSlug = (note: Note) => noteParts(note).slug;
export const noteTitle = (note: Note) =>
  note.data.title ?? humanize(noteSlug(note).split('/').pop() ?? note.id);

/** Notes in one section folder, in reading order. */
export async function getNotes(courseId: string, sectionId: string): Promise<Note[]> {
  const all = await getCollection('notes', (n) => {
    const p = noteParts(n);
    return p.course === courseId && p.section === sectionId && !n.data.draft;
  });
  return all.sort(
    (a, b) =>
      (a.data.week ?? Infinity) - (b.data.week ?? Infinity) ||
      (a.data.order ?? Infinity) - (b.data.order ?? Infinity) ||
      noteSlug(a).localeCompare(noteSlug(b), undefined, { numeric: true }),
  );
}

export interface NoteGroup {
  label?: string;
  notes: Note[];
}

export function groupNotes(notes: Note[], groupBy: Section['groupBy']): NoteGroup[] {
  if (groupBy === 'none') return [{ notes }];
  const groups = new Map<string, Note[]>();
  for (const note of notes) {
    const key =
      groupBy === 'week'
        ? note.data.week !== undefined ? `Week ${note.data.week}` : 'Other'
        : note.data.topic ?? 'Other';
    groups.set(key, [...(groups.get(key) ?? []), note]);
  }
  // "Other" always goes last.
  const other = groups.get('Other');
  groups.delete('Other');
  if (other) groups.set('Other', other);
  return [...groups].map(([label, notes]) => ({ label, notes }));
}

/* ---------- Past exam PDFs ---------- */

const pdfFiles = import.meta.glob<string>('/courses/*/*/*.pdf', {
  query: '?url',
  import: 'default',
  eager: true,
});

export interface PastPaper {
  name: string;
  title: string;
  url: string;
  solutionUrl?: string;
}
export interface PaperYear {
  year: string;
  papers: PastPaper[];
}

/**
 * Reads the PDFs in courses/<course>/<section>/.
 * "2024-midterm.pdf" is the paper, "2024-midterm.solution.pdf" its solution.
 */
export function getPastPapers(courseId: string, sectionId: string): PaperYear[] {
  const prefix = `/courses/${courseId}/${sectionId}/`;
  const files = Object.entries(pdfFiles)
    .filter(([path]) => path.startsWith(prefix))
    .map(([path, url]) => ({ file: path.slice(prefix.length).replace(/\.pdf$/i, ''), url }));

  const papers = new Map<string, PastPaper & { year: string }>();
  const solutions = new Map<string, string>();
  for (const { file, url } of files) {
    const solution = file.match(/^(.*)[.-]solutions?$/i);
    if (solution) {
      solutions.set(solution[1], url);
      continue;
    }
    const year = file.match(/^(\d{4})[-_ ]?/)?.[1] ?? 'Other';
    const rest = year === 'Other' ? file : file.slice(4).replace(/^[-_ ]/, '');
    papers.set(file, { name: file, title: rest ? humanize(rest) : file, url, year });
  }
  for (const [name, url] of solutions) {
    const paper = papers.get(name);
    if (paper) paper.solutionUrl = url;
  }

  const byYear = new Map<string, PastPaper[]>();
  for (const { year, ...paper } of papers.values()) {
    byYear.set(year, [...(byYear.get(year) ?? []), paper]);
  }
  return [...byYear]
    .sort(([a], [b]) => (a === 'Other' ? 1 : b === 'Other' ? -1 : b.localeCompare(a)))
    .map(([year, papers]) => ({
      year,
      papers: papers.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })),
    }));
}

/** Every PDF in a section folder, by name. Shown as attachments on `page` sections. */
export function getFiles(courseId: string, sectionId: string): { title: string; url: string }[] {
  const prefix = `/courses/${courseId}/${sectionId}/`;
  return Object.entries(pdfFiles)
    .filter(([path]) => path.startsWith(prefix) && !path.slice(prefix.length).includes('/'))
    .map(([path, url]) => ({ name: path.slice(prefix.length).replace(/\.pdf$/i, ''), url }))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
    .map(({ name, url }) => ({ title: humanize(name), url }));
}

/* ---------- Upcoming exams ---------- */

/** Exams sorted by date. Which ones are already over is decided in the browser. */
export const sortedExams = (course: Course) =>
  [...course.data.exams].sort((a, b) => a.date.localeCompare(b.date));

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** "2027-01-04T12:30" + "14:30" -> "Mon, 4 Jan 2027 · 12:30–14:30" (no time-zone shifting). */
export function formatExamDate(date: string, withYear = true, end?: string): string {
  const [y, m, d] = date.slice(0, 10).split('-').map(Number);
  const weekday = DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  const time = date.length > 10 ? ` · ${date.slice(11)}${end ? `–${end}` : ''}` : '';
  return `${weekday}, ${d} ${MONTHS[m - 1]}${withYear ? ` ${y}` : ''}${time}`;
}

/* ---------- Summary line shown on a section tile ---------- */

export async function sectionSummary(course: Course, section: Section): Promise<string | undefined> {
  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`; // "1 note", "2 PDFs"
  switch (section.type) {
    case 'notes': {
      const n = (await getNotes(course.id, section.id)).length;
      return n ? plural(n, 'note') : 'Empty';
    }
    case 'past-exams': {
      const n = getPastPapers(course.id, section.id).reduce((sum, y) => sum + y.papers.length, 0);
      return n ? plural(n, 'paper') : 'No papers yet';
    }
    case 'page': {
      const n = getFiles(course.id, section.id).length;
      return n ? `Includes ${plural(n, 'PDF')}` : undefined;
    }
    case 'upcoming':
      return undefined;
  }
}
