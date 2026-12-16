// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'SyntaxError',
    code: 'const price = ;',
    mark: ['= ;'],
    result: "err_syntax.mjs:1\nconst price = ;\n              ^\n\nSyntaxError: Unexpected token ';'",
    say: 'A SyntaxError happens before the program runs: JavaScript could not parse the code at the ^.',
  },
  {
    name: 'ReferenceError',
    code: 'console.log(total);',
    mark: ['total'],
    result: 'err_ref.mjs:1\nconsole.log(total);\n            ^\n\nReferenceError: total is not defined',
    say: 'A ReferenceError means you used a variable name that has not been declared here.',
  },
  {
    name: 'TypeError',
    code: 'function shout(name) {\n  return name.toUpperCase();\n}\nshout(undefined);',
    mark: ['name.toUpperCase()'],
    result: "err_stack.mjs:2\n  return name.toUpperCase();\n              ^\n\nTypeError: Cannot read properties of undefined (reading 'toUpperCase')\n    at shout (err_stack.mjs:2:15)",
    say: 'A TypeError means a value had the wrong type for what you tried to do, such as reading a property on undefined.',
  },
  {
    name: 'RangeError',
    code: 'const items = new Array(-1);',
    mark: ['-1'],
    result: 'err_range.mjs:1\nconst items = new Array(-1);\n              ^\n\nRangeError: Invalid array length',
    say: 'A RangeError means a number is outside the allowed range, such as a negative array length.',
  },
];
