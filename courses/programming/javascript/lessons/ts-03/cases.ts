// Results from real runs with tsc 6.0.3 and Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Infer T',
    code: "function first<T>(items: T[]): T | undefined {\n  return items[0];\n}\nconst n = first([10, 20, 30]);\nconst s = first(['a', 'b']);\nconsole.log(n, s);",
    mark: ['<T>'],
    result: '10 a',
    say: 'TypeScript infers T = number for n and T = string for s from the array arguments.',
  },
  {
    name: 'extends ok',
    code: "function longest<T extends { length: number }>(a: T, b: T): T {\n  return a.length >= b.length ? a : b;\n}\nconsole.log(longest('tea', 'coffee'));",
    mark: ['extends { length: number }'],
    result: 'coffee',
    say: 'The constraint promises that T has a length number, while still returning the exact type T.',
  },
  {
    name: 'extends fail',
    code: 'function longest<T extends { length: number }>(a: T, b: T): T {\n  return a.length >= b.length ? a : b;\n}\nconsole.log(longest(10, 20));',
    mark: ['10'],
    result: "error TS2345: Argument of type 'number' is not assignable to parameter of type '{ length: number; }'.",
    say: 'A number has no length property, so the constraint rejects the call at compile time.',
  },
  {
    name: 'keyof ok',
    code: "function pick<T, K extends keyof T>(obj: T, key: K): T[K] {\n  return obj[key];\n}\nconsole.log(pick({ name: 'Ada', age: 36 }, 'name'));",
    mark: ['K extends keyof T'],
    result: 'Ada',
    say: 'K is constrained to the keys of obj ("name" | "age"), and the return type is the exact property type T[K].',
  },
  {
    name: 'keyof fail',
    code: "function pick<T, K extends keyof T>(obj: T, key: K): T[K] {\n  return obj[key];\n}\nconsole.log(pick({ name: 'Ada', age: 36 }, 'role'));",
    mark: ["'role'"],
    result: 'error TS2345: Argument of type \'"role"\' is not assignable to parameter of type \'"name" | "age"\'.',
    say: 'Because role is not a key of the object, TypeScript catches the typo before the code runs.',
  },
];
