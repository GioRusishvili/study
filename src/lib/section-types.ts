/**
 * The kinds of section a course can have. Each kind has one renderer in
 * src/sections/. A new section on a course only needs one of these kinds;
 * a new kind is only needed for a new kind of layout.
 */
export const SECTION_TYPES = ['notes', 'page', 'past-exams', 'upcoming'] as const;
export type SectionType = (typeof SECTION_TYPES)[number];
