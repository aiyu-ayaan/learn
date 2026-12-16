// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'includes',
    code: `const nums = [4, 9, 16, 25];
nums.includes(16);`,
    mark: ['includes(16)'],
    result: 'true',
    say: 'includes checks for a value directly (including NaN) and returns a boolean.',
  },
  {
    name: 'find',
    code: `const nums = [4, 9, 16, 25];
nums.find((n) => n > 10);`,
    mark: ['find((n) => n > 10)'],
    result: '16',
    say: 'find returns the first item where the test returns truthy, and stops looking. If none match, it returns undefined.',
  },
  {
    name: 'findIndex',
    code: `const nums = [4, 9, 16, 25];
nums.findIndex((n) => n > 10);`,
    mark: ['findIndex((n) => n > 10)'],
    result: '2',
    say: 'findIndex returns the index of the first match, or -1 if nothing matches.',
  },
  {
    name: 'some',
    code: `const nums = [4, 9, 16, 25];
nums.some((n) => n > 20);`,
    mark: ['some((n) => n > 20)'],
    result: 'true',
    say: 'some returns true as soon as one item passes the test, and stops early.',
  },
  {
    name: 'every',
    code: `const nums = [4, 9, 16, 25];
nums.every((n) => n > 0);`,
    mark: ['every((n) => n > 0)'],
    result: 'true',
    say: 'every returns true only if all items pass, stopping early at the first false.',
  },
];
