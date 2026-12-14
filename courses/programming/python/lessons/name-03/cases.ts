import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: '5', code: 'x = 5\nprint(type(x))', mark: ['5'], result: "<class 'int'>", say: 'The object is a whole number. The name x has no type of its own.' },
  { name: "'five'", code: "x = 'five'\nprint(type(x))", mark: ["'five'"], result: "<class 'str'>", say: 'The same name refers to a text now. Python does not complain.' },
  { name: '5.0', code: 'x = 5.0\nprint(type(x))', mark: ['5.0'], result: "<class 'float'>", say: 'With a point, it is a decimal number, even if nothing stands behind the point.' },
  { name: '[1]', code: 'x = [1]\nprint(type(x))', mark: ['[1]'], result: "<class 'list'>", say: 'A list is an object too. Its type says that it has methods such as append.' },
  { name: 'None', code: 'x = None\nprint(type(x))', mark: ['None'], result: "<class 'NoneType'>", say: 'Even "nothing" is an object with a type.' },
  { name: 'print', code: 'x = print\nprint(type(x))', mark: ['x = print'], result: "<class 'builtin_function_or_method'>", say: 'A function is an object as well. Now x(1) would print 1.' },
];
