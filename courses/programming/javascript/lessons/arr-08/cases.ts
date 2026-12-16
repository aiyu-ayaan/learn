// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'WeakMap attach',
    code: `const meta = new WeakMap();
let user = { name: 'Ana' };
meta.set(user, { logins: 3 });
console.log(meta.get(user), meta.has(user));`,
    mark: ['new WeakMap()', 'meta.set(user'],
    result: '{ logins: 3 } true',
    say: 'WeakMap attaches extra data to user without preventing garbage collection once user is no longer reachable.',
  },
  {
    name: 'WeakRef deref',
    code: `let user = { name: 'Ana' };
const ref = new WeakRef(user);
console.log(ref.deref());`,
    mark: ['new WeakRef(user)', 'ref.deref()'],
    result: "{ name: 'Ana' }",
    say: 'deref() returns the target object if it is still alive, or undefined after the collector frees it.',
  },
  {
    name: 'No size or loop',
    code: `const meta = new WeakMap();
meta.set({ id: 1 }, 'cached');
console.log(meta.size);`,
    mark: ['meta.size'],
    result: 'undefined',
    say: 'WeakMap has no size, keys(), or for...of, so your code cannot observe when garbage collection happens.',
  },
];
