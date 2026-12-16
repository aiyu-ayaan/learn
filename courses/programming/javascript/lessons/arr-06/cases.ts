// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'reverse vs toReversed',
    code: `const a = [1, 2, 3];
const b = a.reverse();
const c = [1, 2, 3];
const d = c.toReversed();
console.log(a, c, d);`,
    mark: ['reverse()', 'toReversed()'],
    result: '[ 3, 2, 1 ] [ 1, 2, 3 ] [ 3, 2, 1 ]',
    say: 'reverse changes a in place and returns the same array. toReversed leaves c untouched and returns a new array.',
  },
  {
    name: 'splice vs toSpliced',
    code: `const a = ['a', 'b', 'c'];
const b = a.toSpliced(1, 1, 'x');
console.log(a, b);`,
    mark: ['toSpliced(1, 1, \'x\')'],
    result: "[ 'a', 'b', 'c' ] [ 'a', 'x', 'c' ]",
    say: 'splice changes the original array; toSpliced returns a new array with the edit.',
  },
  {
    name: 'with',
    code: `const a = ['a', 'b', 'c'];
const c = a.with(1, 'y');
console.log(a, c);`,
    mark: ['with(1, \'y\')'],
    result: "[ 'a', 'b', 'c' ] [ 'a', 'y', 'c' ]",
    say: 'with(index, value) replaces one slot in a new copy, leaving a unchanged.',
  },
  {
    name: 'slice',
    code: `const a = [10, 20, 30, 40];
const part = a.slice(1, 3);
console.log(a, part);`,
    mark: ['slice(1, 3)'],
    result: '[ 10, 20, 30, 40 ] [ 20, 30 ]',
    say: 'slice copies from start up to (not including) end, and leaves the original array alone.',
  },
];
