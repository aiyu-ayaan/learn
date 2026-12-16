// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Default',
    code: "function greet(name = 'guest') {\n  return `Hi, ${name}`;\n}\nconsole.log(greet(), greet(undefined), greet(null), greet(''));",
    mark: ["name = 'guest'"],
    result: 'Hi, guest Hi, guest Hi, null Hi, ',
    say: 'A default runs only when the argument is missing or undefined. null and empty string are kept.',
  },
  {
    name: 'Fresh each call',
    code: "function addTo(item, list = []) {\n  list.push(item);\n  return list;\n}\nconsole.log(addTo('a'), addTo('b'));",
    mark: ['list = []'],
    result: "[ 'a' ]\n[ 'b' ]",
    say: 'The default expression runs fresh on every call that needs it, so each call gets its own array.',
  },
  {
    name: 'Earlier parameter',
    code: 'function box(width, height = width * 2) {\n  return [width, height];\n}\nconsole.log(box(5), box(5, 3));',
    mark: ['height = width * 2'],
    result: '[ 5, 10 ] [ 5, 3 ]',
    say: 'A default can read any parameter that stands to its left.',
  },
  {
    name: 'Rest',
    code: 'function sum(first, ...rest) {\n  let total = first;\n  for (const n of rest) total += n;\n  return total;\n}\nconsole.log(sum(10), sum(10, 20, 30));',
    mark: ['...rest'],
    result: '10 60',
    say: '...rest collects all remaining arguments into a real array. When none are left, rest is [].',
  },
  {
    name: 'Spread',
    code: 'const nums = [4, 9, 2];\nconsole.log(Math.max(...nums));',
    mark: ['...nums'],
    result: '9',
    say: '... in a call spreads an iterable out into separate arguments.',
  },
];
