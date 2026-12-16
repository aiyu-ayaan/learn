// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Block',
    code: "{\n  const secret = 42;\n  console.log('inside:', secret);\n}",
    mark: ['const secret = 42'],
    result: 'inside: 42',
    say: 'const and let belong to the nearest { ... } block. Outside the closing brace, secret does not exist.',
  },
  {
    name: 'Function',
    code: "function make() {\n  var local = 'hidden';\n  return local;\n}\nconsole.log(make());",
    mark: ["var local = 'hidden'"],
    result: 'hidden',
    say: 'Even var cannot escape a function. Every variable declared inside a function stays inside it.',
  },
  {
    name: 'Shadowing',
    code: "const x = 'outer';\nfunction show() {\n  const x = 'inner';\n  console.log('in show:', x);\n}\nshow();\nconsole.log('outside:', x);",
    mark: ["const x = 'inner'"],
    result: 'in show: inner\noutside: outer',
    say: 'Lookup starts in the innermost scope and walks outward. The inner x hides the outer x without changing it.',
  },
  {
    name: 'Module',
    code: "const moduleVal = 99;\nconsole.log('on globalThis:', globalThis.moduleVal);",
    mark: ['const moduleVal = 99'],
    result: 'on globalThis: undefined',
    say: 'In an ES module (.mjs or type: "module"), top-level variables belong to that file, not to globalThis.',
  },
];
