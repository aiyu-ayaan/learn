// Reads outline.md, the one list of sections and lessons in a course.

export const kinds = {
  project: 'Project',
  trace: 'Step through',
  simulator: 'Simulator',
  drawing: 'Drawing',
  clip: 'Clip',
  code: 'Code',
} as const;
export type Kind = keyof typeof kinds;

export interface Lesson { id: string; title: string; covers: string; kind: Kind }
export interface Section { number: number; title: string; intro: string; lessons: Lesson[] }

/** In order of importance: the first code a lesson has decides its kind. */
const codes: Record<string, Kind> = { T: 'trace', S: 'simulator', D: 'drawing', C: 'clip', none: 'code' };
const ROW = /^\| `([a-z]+-\d{2})` \| (.+?) (?<!\\)\| (.+?) (?<!\\)\| (.+?) \|$/;
/** Markdown tables write a pipe as \| */
const unescape = (text: string) => text.replaceAll('\\|', '|');

/** Throws on any row it cannot read, so a lesson never goes missing quietly. */
export function parseOutline(source: string): Section[] {
  const seen = new Set<string>();
  const sections = source.split(/^## (?=\d+\. )/m).slice(1).map((block, index) => {
    const [heading, ...rest] = block.split('\n');
    const [number, ...title] = heading.split('. ');
    const name = title.join('. ').trim();
    if (+number !== index) throw new Error(`Section "${name}" has number ${number}, expected ${index}`);

    const rows = rest.filter((line) => line.startsWith('|')).slice(2);
    if (!rows.length) throw new Error(`Section "${name}" has no lessons`);
    const lessons = rows.map((line): Lesson => {
      const row = line.trim().match(ROW);
      if (!row) throw new Error(`Cannot read this row in "${name}": ${line}`);
      const [, id, title, covers, visual] = row;
      if (seen.has(id)) throw new Error(`Lesson ID ${id} is used twice`);
      seen.add(id);
      const used = visual.split(' ');
      const unknown = used.find((code) => !(code in codes));
      if (unknown) throw new Error(`Lesson ${id} has an unknown visual code: ${unknown}`);
      const main = Object.keys(codes).find((code) => used.includes(code))!;
      return { id, title: unescape(title), covers: unescape(covers), kind: title.startsWith('Project:') ? 'project' : codes[main] };
    });
    const intro = rest.find((line) => line.trim())!.trim();
    if (intro.startsWith('|')) throw new Error(`Section "${name}" needs one sentence before its table`);
    return { number: index, title: name, intro, lessons };
  });
  if (!sections.length) throw new Error('The outline has no sections');
  return sections;
}
