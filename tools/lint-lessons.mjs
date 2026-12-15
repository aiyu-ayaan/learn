// Checks the rules of the create-course skill that the build cannot see.
// Usage: node tools/lint-lessons.mjs [course]. Exit code 1 when a rule is broken.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const only = process.argv[2];
const root = 'courses';
const errors = [];
const warnings = [];
const descriptions = new Map();

const fail = (file, text) => errors.push(`${file}: ${text}`);
const warn = (file, text) => warnings.push(`${file}: ${text}`);

/** The text of a file without code blocks, inline code and import lines: the prose a learner reads. */
const prose = (text) => text.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '').replace(/^import .*$/gm, '');

for (const category of readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory())) {
  for (const course of readdirSync(join(root, category.name), { withFileTypes: true }).filter((d) => d.isDirectory())) {
    const dir = join(root, category.name, course.name);
    const lessonsDir = join(dir, 'lessons');
    if (!existsSync(lessonsDir)) continue;
    const outline = existsSync(join(dir, 'outline.md')) ? readFileSync(join(dir, 'outline.md'), 'utf8') : '';
    for (const id of readdirSync(lessonsDir)) {
      const file = join(lessonsDir, id, 'lesson.mdx');
      if (!existsSync(file)) continue;
      const text = readFileSync(file, 'utf8');
      const head = text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
      const body = text.slice(head.length + 8);

      // The description is unique on the site, so it is counted for every course.
      const description = head.match(/^description:\s*"?(.*?)"?\s*$/m)?.[1] ?? '';
      if (descriptions.has(description)) fail(file, `same description as ${descriptions.get(description)}`);
      descriptions.set(description, file);
      if (only && course.name !== only) continue;

      if (!/^[a-z]+-\d{2}$/.test(id)) fail(file, `lesson ID "${id}" is not <prefix>-<two digits>`);
      if (!outline.includes(`\`${id}\``)) fail(file, `lesson ID ${id} has no row in outline.md`);
      if (description.length < 60 || description.length > 110) fail(file, `description has ${description.length} characters, needs 60 to 110`);

      // Every <Ask> has exactly one right answer, and the lesson ends with one final <Ask>.
      const asks = [...body.matchAll(/<Ask\b([\s\S]*?)\/>/g)].map((m) => m[1]);
      if (asks.filter((a) => /^\s*final\b/.test(a)).length !== 1) fail(file, 'needs exactly one <Ask final>');
      const places = [];
      asks.forEach((ask, n) => {
        const options = ask.split(/\{\s*text:/).slice(1);
        const right = options.map((o, i) => (/right:\s*true/.test(o) ? i : -1)).filter((i) => i >= 0);
        if (right.length !== 1) fail(file, `<Ask> number ${n + 1} has ${right.length} right answers, needs 1`);
        if (options.length < 2) fail(file, `<Ask> number ${n + 1} has fewer than 2 options`);
        if (options.some((o) => !/why:/.test(o))) fail(file, `<Ask> number ${n + 1} has an option without why`);
        if (ask.includes("\\'")) fail(file, `<Ask> number ${n + 1} uses \\'. Use double quotes`);
        places.push(right[0]);
      });
      if (places.length > 1 && places.every((p) => p === places[0])) warn(file, `every right answer is option ${places[0] + 1}. Move one`);

      if (/<\w+[^>]*\s\{(cases|traces)\}/.test(body)) fail(file, 'short form {cases} or {traces} does not compile. Write cases={cases}');

      // "just after" and "easy to miss" are fine: they place something or warn of a trap.
      const words = prose(body).match(/\b(simply|obviously|of course|easily|just(?! (after|before|below|above|as|the same))|easy(?! to (miss|lose|mix|ignore|make|forget|overlook)))\b/gi);
      if (words) fail(file, `words the skill forbids: ${[...new Set(words.map((w) => w.toLowerCase()))].join(', ')}`);

      // Output in a lesson must come from a real run. A results file says so in its first lines.
      for (const extra of ['cases.ts', 'traces.ts']) {
        const path = join(lessonsDir, id, extra);
        if (existsSync(path) && !/\b(run|ran|runs)\b/i.test(readFileSync(path, 'utf8').split('\n').slice(0, 3).join(' ')))
          warn(path, 'first lines should say the results come from a real run, and with which version');
      }
      if (/error\[E\d{4}\]/.test(body) && !/```text[\s\S]*?error\[E\d{4}\]/.test(body)) warn(file, 'an error code is named, but no `text` block shows the real error');
    }
  }
}

for (const w of warnings) console.log(`warning  ${w}`);
for (const e of errors) console.log(`error    ${e}`);
console.log(`${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
