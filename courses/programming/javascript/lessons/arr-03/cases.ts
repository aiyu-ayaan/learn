// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'map',
    code: `const prices = [10, 25, 40, 15];
prices.map((p) => p * 2);`,
    mark: ['map((p) => p * 2)'],
    result: '[ 20, 50, 80, 30 ]',
    say: 'map runs the function on every item and returns a new array of the same length.',
  },
  {
    name: 'filter',
    code: `const prices = [10, 25, 40, 15];
prices.filter((p) => p >= 20);`,
    mark: ['filter((p) => p >= 20)'],
    result: '[ 25, 40 ]',
    say: 'filter keeps each item where the function returns a truthy value.',
  },
  {
    name: 'reduce',
    code: `const prices = [10, 25, 40, 15];
prices.reduce((sum, p) => sum + p, 0);`,
    mark: ['reduce((sum, p) => sum + p, 0)'],
    result: '90',
    say: 'reduce walks through the array with an accumulator, starting at 0, and returns one final value.',
  },
  {
    name: 'empty reduce',
    code: `[].reduce((sum, p) => sum + p, 0);`,
    mark: [', 0'],
    result: '0',
    say: 'Passing 0 as the initial value gives reduce a safe starting point even on an empty array.',
  },
];
