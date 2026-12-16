// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'default sort',
    code: `[10, 2, 1].sort();`,
    mark: ['.sort()'],
    result: '[ 1, 10, 2 ]',
    say: 'With no comparator, sort turns items into strings and compares UTF-16 code units, so "10" comes before "2".',
  },
  {
    name: 'a - b',
    code: `[10, 2, 1].sort((a, b) => a - b);`,
    mark: ['a - b'],
    result: '[ 1, 2, 10 ]',
    say: 'Negative means a comes first; positive means b comes first; zero keeps their relative order.',
  },
  {
    name: 'b - a',
    code: `[10, 2, 1].sort((a, b) => b - a);`,
    mark: ['b - a'],
    result: '[ 10, 2, 1 ]',
    say: 'Flipping the subtraction sorts numbers from largest to smallest.',
  },
  {
    name: 'stability',
    code: `const items = [
  { name: 'tea', rank: 2 },
  { name: 'oat', rank: 1 },
  { name: 'fig', rank: 2 },
];
items.toSorted((a, b) => a.rank - b.rank);`,
    mark: ['toSorted'],
    result: `[
  { name: 'oat', rank: 1 },
  { name: 'tea', rank: 2 },
  { name: 'fig', rank: 2 }
]`,
    say: 'Since ES2019, sort and toSorted are stable: tea stays ahead of fig because both have rank 2.',
  },
  {
    name: 'toSorted',
    code: `const orig = [3, 1, 2];
const next = orig.toSorted((a, b) => a - b);
console.log(orig, next);`,
    mark: ['toSorted'],
    result: '[ 3, 1, 2 ] [ 1, 2, 3 ]',
    say: 'toSorted returns a new sorted array and leaves orig untouched. sort changes orig in place.',
  },
];
