// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Object key clash',
    code: `const obj = {};
const a = { id: 1 };
const b = { id: 2 };
obj[a] = 'A';
obj[b] = 'B';
console.log(obj[a], Object.keys(obj));`,
    mark: ['obj[a]', 'obj[b]'],
    result: "B [ '[object Object]' ]",
    say: 'A plain object converts every non-symbol key to a string, so both a and b become "[object Object]".',
  },
  {
    name: 'Map with objects',
    code: `const map = new Map();
const a = { id: 1 };
const b = { id: 2 };
map.set(a, 'A');
map.set(b, 'B');
console.log(map.get(a), map.get(b), map.size);`,
    mark: ['set(a', 'set(b'],
    result: 'A B 2',
    say: 'Map keeps each object reference as its own key, and size counts the entries.',
  },
  {
    name: 'Set unique values',
    code: `const tags = new Set(['js', 'web', 'js', NaN, NaN]);
console.log([...tags], tags.size, tags.has('web'));`,
    mark: ["new Set(['js', 'web', 'js', NaN, NaN])"],
    result: "[ 'js', 'web', NaN ] 3 true",
    say: 'Set stores each value once in insertion order, and treats NaN as equal to NaN.',
  },
];
