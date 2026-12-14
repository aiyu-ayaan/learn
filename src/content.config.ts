// What a course and a lesson must contain. A file that does not match stops the build.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const link = z.strictObject({ title: z.string(), url: z.url() });

/** courses/<category>/<course>/course.yaml. The entry ID is "<category>/<course>". */
const courses = defineCollection({
  loader: glob({ base: './courses', pattern: '*/*/course.yaml', generateId: ({ entry }) => entry.replace('/course.yaml', '') }),
  schema: z.strictObject({
    title: z.string(),
    /** One sentence: what the learner can do after the course. */
    tagline: z.string().max(120),
    description: z.string(),
    /** Position in the catalog. */
    order: z.int(),
    /** Cover colour. The text on it needs a contrast of 4.5. */
    colour: z.string().regex(/^#[0-9a-f]{6}$/),
    ink: z.enum(['light', 'dark']),
    outcomes: z.array(z.string()).min(4).max(8),
    requirements: z.array(z.string()).min(1),
    starts: z.array(z.strictObject({ who: z.string(), advice: z.string(), section: z.int() })),
    /** Groups of sections, by number. Every section belongs to exactly one stage. */
    stages: z.array(z.strictObject({ title: z.string(), note: z.string(), from: z.int(), to: z.int() })),
    sources: z.array(link).min(1),
  }),
});

/** courses/<category>/<course>/lessons/<lesson ID>/lesson.mdx. The entry ID is "<course>/<lesson ID>". */
const lessons = defineCollection({
  loader: glob({
    base: './courses',
    pattern: '*/*/lessons/*/lesson.mdx',
    generateId: ({ entry }) => entry.replace(/^[^/]+\/([^/]+)\/lessons\/([^/]+)\/lesson\.mdx$/, '$1/$2'),
  }),
  schema: z.strictObject({
    /** Title without Markdown, for the browser tab. The page heading comes from the outline. */
    title: z.string(),
    /** The question the lesson answers. Shown under the title. */
    question: z.string().max(120),
    description: z.string(),
    /** The mind map at the end: the ideas of the lesson and what to remember about each. */
    map: z.array(z.strictObject({ idea: z.string().max(40), points: z.array(z.string().max(70)).min(1).max(4) })).min(2).max(6),
    sources: z.array(link).min(1),
  }),
});

export const collections = { courses, lessons };
