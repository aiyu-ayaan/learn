// The curriculum document is the only list of lessons until real content files exist.
import source from '../../../development/docs/04-curriculum.md?raw';

export interface Lesson { id: string; title: string; covers: string }
export interface Unit { number: number; title: string; intro: string; lessons: Lesson[] }

/** Lessons that have a page. */
export const ready = new Set(['own-03']);

export const units: Unit[] = source.split(/^## (?=\d+\. )/m).slice(1).map((block) => {
  const [heading, ...rest] = block.split('\n');
  const [number, ...title] = heading.split('. ');
  const lessons = rest.flatMap((line) => {
    const row = line.match(/^\| `([a-z]+-\d+)` \| (.+?) (?<!\\)\| (.+?) (?<!\\)\|/);
    return row ? [{ id: row[1], title: row[2], covers: row[3] }] : [];
  });
  return { number: +number, title: title.join('. ').trim(), intro: rest.find((l) => l.trim())!.trim(), lessons };
});

export const total = units.reduce((n, u) => n + u.lessons.length, 0);
if (total !== 240) throw new Error(`Expected 240 lessons in the curriculum, found ${total}`);

export const stages = [
  { name: 'Core', title: 'Core: take these in order', units: units.slice(0, 10) },
  { name: 'Intermediate', title: 'Intermediate: take these in any order', units: units.slice(10, 14) },
  { name: 'Advanced', title: 'Advanced', note: 'Async needs Threads. Unsafe needs Smart pointers.', units: units.slice(14) },
];

/** Titles contain inline code in Markdown. Splits them so odd parts are code. */
export const parts = (text: string) => text.split('`');
