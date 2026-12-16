// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Array (eager)',
    code: "const eager = [1, 2, 3, 4]\n  .map((x) => { console.log('map', x); return x * 2; })\n  .slice(0, 2);\nconsole.log(eager);",
    mark: ['.map(', '.slice(0, 2)'],
    result: 'map 1\nmap 2\nmap 3\nmap 4\n[ 2, 4 ]',
    say: 'Array.map runs on every item first and builds a full new array before slice(0, 2) keeps two.',
  },
  {
    name: 'Iterator (lazy)',
    code: "const lazy = [1, 2, 3, 4]\n  .values()\n  .map((x) => { console.log('map', x); return x * 2; })\n  .take(2)\n  .toArray();\nconsole.log(lazy);",
    mark: ['.values()', '.take(2)', '.toArray()'],
    result: 'map 1\nmap 2\n[ 2, 4 ]',
    say: 'An iterator pulls one item at a time. Once take(2) has two items, map never sees 3 or 4.',
  },
  {
    name: 'filter + take',
    code: 'function* naturals() { let n = 1; while (true) yield n++; }\nconst evens = naturals()\n  .filter((x) => x % 2 === 0)\n  .take(3)\n  .toArray();\nconsole.log(evens);',
    mark: ['.filter((x) => x % 2 === 0)', '.take(3)'],
    result: '[ 2, 4, 6 ]',
    say: 'Even on an infinite generator, filter and take stop as soon as three even numbers are found.',
  },
  {
    name: 'drop + take',
    code: 'const mid = Iterator.from([10, 20, 30, 40, 50])\n  .drop(1)\n  .take(2)\n  .toArray();\nconsole.log(mid);',
    mark: ['Iterator.from(', '.drop(1)', '.take(2)'],
    result: '[ 20, 30 ]',
    say: 'Iterator.from wraps any iterable. drop(1) skips the first item, and take(2) keeps the next two.',
  },
  {
    name: 'No consumer',
    code: 'function* naturals() { let n = 1; while (true) yield n++; }\nlet ran = false;\nnaturals().map((x) => { ran = true; return x * 2; });\nconsole.log(\'ran:\', ran);',
    mark: ['.map('],
    result: 'ran: false',
    say: 'Without toArray(), for...of, or next(), no values are pulled. The callback never runs.',
  },
  {
    name: 'Single use',
    code: 'const it = Iterator.from([1, 2, 3]).map((x) => x * 10);\nconsole.log(it.toArray());\nconsole.log(it.toArray());',
    mark: ['it.toArray()'],
    result: '[ 10, 20, 30 ]\n[]',
    say: 'toArray() exhausts the iterator. Calling it a second time on the same iterator returns [].',
  },
];
