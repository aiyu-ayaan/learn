import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: 'let a', title: 'JavaScript makes undefined', code: 'let a;\nconsole.log(a);', mark: ['let a;'], result: 'undefined', say: 'A variable that has no value yet holds undefined.' },
  { name: 'Property', title: 'JavaScript makes undefined', code: "const user = { name: 'Ana' };\nconsole.log(user.age);", mark: ['user.age'], result: 'undefined', say: 'An object has no property age. Asking for it is not an error.' },
  { name: 'Argument', title: 'JavaScript makes undefined', code: 'function show(x) {\n  return x;\n}\nconsole.log(show());', mark: ['show()'], result: 'undefined', say: 'The call passed nothing, so the parameter x is undefined.' },
  { name: 'No return', title: 'JavaScript makes undefined', code: 'function noReturn() {}\nconsole.log(noReturn());', mark: ['noReturn()'], result: 'undefined', say: 'A function that does not return a value gives undefined.' },
  { name: 'Past the end', title: 'JavaScript makes undefined', code: 'console.log([1, 2][5]);', mark: ['[5]'], result: 'undefined', say: 'An array has no item 5. You get undefined, not an error.' },
  { name: 'find', title: 'JavaScript makes undefined', code: 'console.log([1, 2].find((n) => n > 5));', mark: ['find'], result: 'undefined', say: 'find has nothing to return when no item fits.' },
  { name: 'match', title: 'A function says null', code: "console.log('abc'.match(/x/));", mark: ['match'], result: 'null', say: 'match chose null to say "I looked, and there is nothing". Somebody wrote that on purpose.' },
  { name: 'JSON', title: 'A file says null', code: "console.log(JSON.parse('{\"a\":null}'));", mark: ['null'], result: '{ a: null }', say: 'JSON has null but no undefined. Data from a server uses null for "empty".' },
];
