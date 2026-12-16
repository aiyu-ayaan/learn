// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Declaration',
    code: "console.log(greet('Ana'));\nfunction greet(name) {\n  return 'Hello, ' + name;\n}",
    mark: ['function greet(name)'],
    result: 'Hello, Ana',
    say: 'A function declaration is hoisted with its body, so you can call it before its line in the file.',
  },
  {
    name: 'Expression',
    code: "console.log(greet('Ana'));\nconst greet = function (name) {\n  return 'Hello, ' + name;\n};",
    mark: ['const greet = function (name)'],
    result: "ReferenceError: Cannot access 'greet' before initialization",
    say: 'A function expression sits inside a const assignment. It does not exist until that line runs.',
  },
  {
    name: 'Arrow',
    code: 'const double = (n) => n * 2;\nconsole.log(double(4));',
    mark: ['=> n * 2'],
    result: '8',
    say: 'An arrow function without braces returns the expression on the right.',
  },
  {
    name: 'Object return',
    code: 'const makePair = (a, b) => ({ a, b });\nconsole.log(makePair(1, 2));',
    mark: ['({ a, b })'],
    result: '{ a: 1, b: 2 }',
    say: 'Wrap an object literal in parentheses so JavaScript does not read the braces as a function body.',
  },
  {
    name: 'Brace trap',
    code: 'const makePair = (a, b) => { a, b };\nconsole.log(makePair(1, 2));',
    mark: ['{ a, b }'],
    result: 'undefined',
    say: 'Without parentheses, { ... } is a block body with no return statement, so the call gives undefined.',
  },
];
