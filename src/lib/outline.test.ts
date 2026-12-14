import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseOutline } from './outline.ts';
import { checkSteps } from './template.ts';

const outline = (...rows: string[]) => `# X\n\n## 0. Start\n\nIntro.\n\n| ID | Lesson | Covers | Visual |\n| --- | --- | --- | --- |\n${rows.join('\n')}\n`;

test('the Rust outline has 240 lessons in 20 sections', () => {
  const sections = parseOutline(readFileSync('courses/programming/rust/outline.md', 'utf8'));
  assert.equal(sections.length, 20);
  assert.equal(sections.flatMap((s) => s.lessons).length, 240);
});

test('reads a row, its pipes and its most important visual', () => {
  const [section] = parseOutline(outline('| `a-01` | One `x \\| y` | C | C T |', '| `a-02` | Project: two | C | none |'));
  assert.equal(section.intro, 'Intro.');
  assert.deepEqual(section.lessons.map((l) => [l.id, l.title, l.kind]), [['a-01', 'One `x | y`', 'trace'], ['a-02', 'Project: two', 'project']]);
});

test('refuses a row it cannot read, a repeated ID and an unknown visual', () => {
  assert.throws(() => parseOutline(outline('| a-01 | One | C | T |')), /Cannot read/);
  assert.throws(() => parseOutline(outline('| `a-01` | One | C | T |', '| `a-01` | Two | C | T |')), /twice/);
  assert.throws(() => parseOutline(outline('| `a-01` | One | C | X |')), /unknown visual/);
});

test('a lesson needs every step in order', () => {
  const steps = ['Problem', 'Predict', 'Watch it run', 'The rule', 'Extra', 'Break it', 'Change it', 'Check'];
  checkSteps('x/a-01', steps, { kind: 'trace' });
  checkSteps('x/a-01', ['Problem', 'Step 1', 'Check'], { kind: 'project' });
  assert.throws(() => checkSteps('x/a-01', steps.slice(1), { kind: 'trace' }), /no "## Problem"/);
  assert.throws(() => checkSteps('x/a-01', steps.toReversed(), { kind: 'trace' }), /order/);
});
