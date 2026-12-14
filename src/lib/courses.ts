// Joins the files of each course folder. Pages read courses only through this module.
import { getCollection, type CollectionEntry } from 'astro:content';
import { parseOutline, type Lesson, type Section } from './outline.ts';
import type { Trace } from './trace.ts';

const outlines = import.meta.glob<string>('/courses/*/*/outline.md', { query: '?raw', import: 'default', eager: true });
const covers = import.meta.glob<Trace>('/courses/*/*/cover.ts', { import: 'default', eager: true });

export type Entry = CollectionEntry<'lessons'>;
export interface Course {
  /** Used in the URL and in saved progress, so it never changes. */
  slug: string;
  category: string;
  data: CollectionEntry<'courses'>['data'];
  cover: Trace;
  sections: Section[];
  /** Every lesson in order, written or not. */
  lessons: Lesson[];
  /** Lessons that have a page, by lesson ID. */
  ready: Map<string, Entry>;
}

export async function getCourses(): Promise<Course[]> {
  const entries = await getCollection('lessons');
  const courses = (await getCollection('courses')).map(({ id, data }): Course => {
    const [category, slug] = id.split('/');
    const cover = covers[`/courses/${id}/cover.ts`];
    if (!cover) throw new Error(`courses/${id} has no cover.ts`);
    const source = outlines[`/courses/${id}/outline.md`];
    if (!source) throw new Error(`courses/${id} has no outline.md`);

    const sections = parseOutline(source);
    const lessons = sections.flatMap((s) => s.lessons);
    const staged = data.stages.flatMap((s) => sections.slice(s.from, s.to + 1)).map((s) => s.number);
    if (staged.join() !== sections.map((s) => s.number).join()) {
      throw new Error(`The stages of courses/${id} must cover every section once, in order`);
    }

    const ready = new Map(entries.filter((e) => e.id.startsWith(`${slug}/`)).map((e) => [e.id.split('/')[1], e]));
    for (const lesson of ready.keys()) {
      if (!lessons.some((l) => l.id === lesson)) throw new Error(`Lesson ${slug}/${lesson} is not in the outline`);
    }
    return { slug, category, data, cover, sections, lessons, ready };
  });
  if (new Set(courses.map((c) => c.slug)).size !== courses.length) throw new Error('Two courses have the same folder name');
  return courses.sort((a, b) => a.data.order - b.data.order);
}

/** Inline style that gives a page or a cover the colours of its course. */
export const tint = ({ data }: Course) =>
  `--course:${data.colour};--on-course:${data.ink === 'light' ? '#ffffff' : '#17181b'}`;

/** Titles contain inline code in Markdown. Splits them so odd parts are code. */
export const parts = (text: string) => text.split('`');
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
