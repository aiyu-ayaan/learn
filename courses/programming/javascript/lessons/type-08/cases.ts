import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: 'null', code: 'console.log(typeof null);', mark: ['typeof null'], result: 'object', say: 'A mistake from the first version of JavaScript. It was never corrected, because too much code relies on it.' },
  { name: '[]', code: 'console.log(typeof [], Array.isArray([]));', mark: ['Array.isArray([])'], result: 'object true', say: 'An array is an object. Array.isArray is the way to tell it from other objects.' },
  { name: 'class', code: 'class Dog {}\nconsole.log(typeof Dog, typeof new Dog());', mark: ['typeof Dog', 'typeof new Dog()'], result: 'function object', say: 'A class is a function. What it makes is an object.' },
  { name: 'NaN', code: 'console.log(typeof NaN, Number.isNaN(NaN));', mark: ['Number.isNaN(NaN)'], result: 'number true', say: '"Not a number" is a number. Number.isNaN is the check.' },
  { name: 'undeclared', code: 'console.log(typeof undeclared);', mark: ['typeof undeclared'], result: 'undefined', say: 'typeof is the one operator that does not fail for a name that does not exist.' },
  { name: 'new String', code: "console.log(typeof new String('a'), typeof 'a');", mark: ["new String('a')"], result: 'object string', say: 'new String makes a wrapper object. Do not use it. The plain text is a primitive.' },
  { name: 'Date', code: 'console.log(typeof new Date(0), Object.prototype.toString.call(new Date(0)));', mark: ['Object.prototype.toString.call'], result: 'object [object Date]', say: 'typeof stops at "object". This longer check names the kind.' },
];
