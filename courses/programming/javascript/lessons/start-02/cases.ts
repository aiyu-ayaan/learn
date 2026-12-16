// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'console.log',
    code: "console.log('sum:', 2 + 3);\nconsole.log('a', 1 + 2);",
    mark: ["'sum:', 2 + 3", "'a', 1 + 2"],
    result: 'sum: 5\na 3',
    say: 'console.log prints each argument separated by a space, then starts a new line.',
  },
  {
    name: 'console.error',
    code: "console.error('oops:', 404);",
    mark: ['console.error'],
    result: 'oops: 404',
    say: 'console.error writes to the error stream (stderr). In a terminal you see it right away; browsers colour it red.',
  },
  {
    name: 'Run with node',
    code: '$ node hello.mjs',
    mark: ['node hello.mjs'],
    result: 'sum: 5\na 3\noops: 404',
    say: 'Pass the file name to node in your terminal to run a JavaScript file on your computer.',
  },
  {
    name: 'Script in HTML',
    code: '<script type="module" src="app.js"></script>',
    mark: ['type="module"'],
    result: '(runs app.js after the HTML is parsed)',
    say: 'In a web page, type="module" loads the script without blocking HTML parsing and turns on modern module rules.',
  },
];
