// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Strict mode in .mjs',
    code: 'score = 10;\nconsole.log(score);',
    mark: ['score = 10'],
    result: 'strict_mod.mjs:1\nscore = 10;\n      ^\n\nReferenceError: score is not defined',
    say: 'ES modules turn on strict mode automatically, so assigning to an undeclared name throws instead of creating a global.',
  },
  {
    name: 'Top-level this',
    code: 'console.log(this);',
    mark: ['this'],
    result: 'undefined',
    say: 'In an ES module (.mjs), top-level this is undefined. In an older CommonJS script (.cjs), it is the module exports object.',
  },
  {
    name: 'Semicolons optional',
    code: 'const a = 1\nconst b = 2\nconsole.log(a + b)',
    mark: ['a = 1', 'b = 2'],
    result: '3',
    say: 'JavaScript inserts semicolons at most line breaks automatically.',
  },
  {
    name: 'return + newline trap',
    code: 'function make() {\n  return\n  { ok: true };\n}\nconsole.log(make());',
    mark: ['return\n'],
    result: 'undefined',
    say: 'A newline right after return ends the statement, so make() returns undefined and never reaches { ok: true }.',
  },
];
