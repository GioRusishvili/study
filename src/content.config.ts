import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { SECTION_TYPES } from './lib/section-types';

const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, digits and dashes, e.g. "past-exams"');

// A date, optionally with a start time or a time range, in local time:
//   2027-01-04   |   "2027-01-04 12:30"   |   "2027-01-04 12:30-14:30"
// Kept as text so it means the same wherever the site is built or viewed.
const examDate = z
  .union([z.string(), z.date()])
  .transform((value, ctx) => {
    const text = value instanceof Date ? value.toISOString().slice(0, 10) : value.trim();
    const match = text.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{1,2}):(\d{2})(?:\s*[-–]\s*(\d{1,2}):(\d{2}))?)?$/);
    if (!match) {
      ctx.addIssue({
        code: 'custom',
        message: `Exam date "${text}" should look like 2027-01-04, "2027-01-04 12:30" or "2027-01-04 12:30-14:30"`,
      });
      return z.NEVER;
    }
    const [, y, m, d, hh, mm, endH, endM] = match;
    const pad = (h: string) => h.padStart(2, '0');
    return {
      date: hh ? `${y}-${m}-${d}T${pad(hh)}:${mm}` : `${y}-${m}-${d}`,
      end: endH ? `${pad(endH)}:${endM}` : undefined,
    };
  });

const courses = defineCollection({
  loader: glob({
    pattern: '*/course.{yaml,yml}',
    base: './courses',
    generateId: ({ entry }) => entry.split('/')[0],
  }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a hex color like "#4f6bed"'),
    order: z.number().default(100),
    hidden: z.boolean().default(false),
    exams: z
      .array(
        z
          .object({
            title: z.string(),
            date: examDate,
            location: z.string().optional(),
            covers: z.array(z.string()).default([]),
            notes: z.string().optional(),
          })
          // Flatten to { date: "2027-01-04T12:30", end: "14:30", ... }
          .transform(({ date, ...exam }) => ({ ...exam, ...date })),
      )
      .default([]),
    sections: z
      .array(
        z.object({
          id: slug,
          type: z.enum(SECTION_TYPES),
          title: z.string(),
          description: z.string().optional(),
          groupBy: z.enum(['week', 'topic', 'none']).default('none'),
        }),
      )
      .min(1),
  }),
});

const notes = defineCollection({
  loader: glob({
    pattern: '*/*/**/*.{md,mdx}',
    base: './courses',
    generateId: ({ entry }) => entry.replace(/\.mdx?$/, ''),
  }),
  schema: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    week: z.number().optional(),
    topic: z.string().optional(),
    order: z.number().optional(),
    lang: z.string().optional(), // e.g. "ka" for a note written in Georgian
    draft: z.boolean().default(false),
  }),
});

// Finished courses, grouped by semester, from courses/completed.yaml.
const completed = defineCollection({
  loader: file('./courses/completed.yaml'),
  schema: z.object({
    title: z.string(),
    term: z.string().optional(),
    courses: z.array(
      z.object({
        title: z.string(),
        ects: z.number().min(0),
        course: slug.optional(), // folder in courses/ with its own page
      }),
    ),
  }),
});

export const collections = { courses, notes, completed };
