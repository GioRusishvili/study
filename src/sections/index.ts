import type { SectionType } from '../lib/section-types';
import Notes from './Notes.astro';
import Page from './Page.astro';
import PastExams from './PastExams.astro';
import Upcoming from './Upcoming.astro';

/** Which component renders each section type. */
export const renderers = {
  notes: Notes,
  page: Page,
  'past-exams': PastExams,
  upcoming: Upcoming,
} satisfies Record<SectionType, unknown>;
