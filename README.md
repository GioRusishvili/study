# Study

A personal study site: one card per course, and per course its notes, past papers, exam dates and cheatsheets.

Built with [Astro](https://astro.build). Astro turns Markdown into a fast static site, highlights code, checks the course files for mistakes and animates page changes, so nothing here needs a server and GitHub Pages hosts it for free.

## Run it

```bash
npm install
npm run dev      # http://localhost:4321, reloads as you edit
npm run build    # the finished site, in dist/
```

## Where things are

```
courses/                       ← all content: this is the folder you edit
  programming-abstractions/
    course.yaml                ← title, color, exams, and the list of sections
    studying/                  ← one Markdown file per note
    past-exams/                ← PDFs
    cheatsheet/index.md
src/                           ← the site itself; no need to touch it to add content
  site.ts                      ← site title and tagline
  content.config.ts            ← what course.yaml and notes may contain
  sections/                    ← one renderer per section type
```

If a `course.yaml` or a note has a mistake (a missing title, a badly written date), `npm run dev` and `npm run build` stop with a message that names the file and the field.

---

## How to…

### Add a course

1. Copy a course folder, for example `courses/philosophy/` to `courses/linear-algebra/`. The folder name becomes the URL (`/linear-algebra/`), so use lowercase words joined by dashes.
2. Edit its `course.yaml`:

   ```yaml
   title: Linear Algebra
   subtitle: Vectors, matrices, eigenvalues
   color: "#7a5af8"   # accent color for this course
   order: 8           # position on the home page (lower comes first)
   exams: []
   sections:
     - id: studying
       type: notes
       title: Studying
       groupBy: week
   ```

3. Delete the notes you copied and write your own.

To hide a course without deleting it, add `hidden: true`.

### Add a section

Add an entry under `sections:` in the course's `course.yaml`, then create a folder with the same name as its `id`:

```yaml
  - id: practice            # folder: courses/<course>/practice/
    type: notes             # see the table below
    title: Practice problems
    description: Exercises by topic   # optional, shown on the card
    groupBy: topic          # notes only: week | topic | none
```

| `type` | What it shows | What goes in the folder |
| --- | --- | --- |
| `notes` | A list of notes, grouped by week or topic. Each note opens on its own page. | `.md` / `.mdx` files |
| `page` | One page, such as a cheatsheet or syllabus. Any PDFs in the folder appear as buttons above it. | `index.md`, optional `.pdf` files |
| `past-exams` | PDFs grouped by year, with links to solutions | `.pdf` files |
| `upcoming` | The course's `exams:` with a live countdown | nothing (it reads `course.yaml`) |

Sections appear in the order they're listed. To remove a section, delete its entry; the folder can stay. A custom section like "Debate prep" is just another `notes` or `page` section with its own title.

### Add notes

Create a file in a `notes` section's folder, for example `courses/calculus-1/studying/week-05-integrals.md`:

````markdown
---
title: Integrals
week: 5                    # used when the section has groupBy: week
topic: Integration         # used when the section has groupBy: topic
description: Riemann sums and the fundamental theorem.   # optional
order: 1                   # optional, sorts notes inside a group
---

Inline math like $\int_a^b f(x)\,dx$, and display math:

$$
\frac{d}{dx} \int_a^x f(t)\,dt = f(x)
$$

```cpp
int main() { return 0; }
```
````

- **Code**: fenced blocks with a language (`cpp`, `sql`, `c`, `scheme`, `python`, …) are highlighted in both light and dark mode.
- **Math**: `$…$` inline and `$$…$$` on its own lines (KaTeX).
- **Georgian**: write it as normal. Add `lang: ka` to the frontmatter of a note written in Georgian.
- **Callouts**: in an `.mdx` file you can write `<Callout type="tip" title="Remember">…</Callout>`. The types are `note`, `tip` and `warning`, and no import is needed.
- **Drafts**: `draft: true` hides a note until you remove it.
- Without a `title`, the file name is used (`week-05-integrals` becomes "Integrals").

### Add a past exam PDF

Drop the PDF into the course's `past-exams/` folder and name it starting with the year:

```
courses/databases/past-exams/2025-final.pdf
courses/databases/past-exams/2025-final.solution.pdf    ← optional solution
courses/databases/past-exams/2025-midterm-1.pdf
```

The site groups papers by year, titles them from the name ("Midterm 1"), and puts a **Solution** button on a paper when a matching `.solution.pdf` exists. On a computer, **Preview** opens the PDF inside the page. On a phone, **Open** uses the phone's own PDF viewer.

### Add a syllabus or another PDF to a page

Put the PDF in a `page` section's folder, for example `courses/calculus-1/syllabus/syllabus.pdf`. The page shows a button for it, named after the file (`syllabus.pdf` becomes "Syllabus"), above the page's `index.md`.

### Add an upcoming exam

Add it under `exams:` in the course's `course.yaml`:

```yaml
exams:
  - title: Final exam
    date: "2027-01-22 10:00-12:00"   # or "2027-01-22 10:00", or just 2027-01-22
    location: Main hall          # optional
    covers: [Recursion, Trees]   # optional, shown as tags
    notes: One A4 sheet allowed. # optional
```

If an exam is split into sittings, add one entry per sitting (see `courses/programming-paradigms/course.yaml`).

The nearest exam shows on the course's home card and on its Upcoming exams card, with a countdown. Once an exam's day has passed, it disappears by itself; you don't need to rebuild the site. Times are your local time.

### Mark a course as completed

Finished courses are listed in `courses/completed.yaml`, one entry per semester, and appear under **Completed courses** on the home page with ECTS totals:

```yaml
- id: semester-3
  title: Semester 3
  term: Fall 2026
  courses:
    - title: Calculus I
      ects: 6
      course: calculus-1     # optional: links to courses/calculus-1/
```

A course listed with `course:` keeps its page and notes, but moves from **Current courses** to the completed list. Its page also gets a "Completed" label. Courses without `course:` are just listed by name. Semesters are shown in order of their `id`.

---

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository (for example `study`).
2. On GitHub: **Settings → Pages → Source: GitHub Actions**.
3. Every push to `main` builds and publishes the site at `https://<your-username>.github.io/<repo>/`. The workflow in `.github/workflows/deploy.yml` picks up the repository name, so renaming the repository needs no changes.

## Change the look

- Site title and tagline: `src/site.ts`
- Colors, fonts, spacing: the variables at the top of `src/styles/global.css`
- Note typography: `src/styles/prose.css`
