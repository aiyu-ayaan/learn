// Results from real runs with tsc 6.0.3 and Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Mapped ?',
    code: "type User = { id: number; name: string; active: boolean };\ntype Draft<T> = { [K in keyof T]?: T[K] };\nconst patch: Draft<User> = { name: 'Ada' };\nconsole.log(patch);",
    mark: ['[K in keyof T]?: T[K]'],
    result: "{ name: 'Ada' }",
    say: 'Draft loops over every key K of User, keeps its value type T[K], and marks each property optional with ?.',
  },
  {
    name: 'readonly',
    code: "type User = { id: number; name: string; active: boolean };\ntype Frozen<T> = { readonly [K in keyof T]: T[K] };\nconst fixed: Frozen<User> = { id: 1, name: 'Ada', active: true };\nconsole.log(fixed.name);",
    mark: ['readonly [K in keyof T]'],
    result: 'Ada',
    say: 'Frozen adds the readonly modifier to every property of T without rewriting User.',
  },
  {
    name: 'Write fail',
    code: "type User = { id: number; name: string };\ntype Frozen<T> = { readonly [K in keyof T]: T[K] };\nconst fixed: Frozen<User> = { id: 1, name: 'Ada' };\nfixed.name = 'Grace';",
    mark: ['fixed.name'],
    result: "error TS2540: Cannot assign to 'name' because it is a read-only property.",
    say: 'The mapped readonly modifier blocks property reassignment at compile time.',
  },
  {
    name: 'Conditional',
    code: "type Elem<T> = T extends (infer E)[] ? E : T;\nconst a: Elem<string[]> = 'hi';\nconst b: Elem<number> = 7;\nconsole.log(a, b);",
    mark: ['T extends (infer E)[] ? E : T'],
    result: 'hi 7',
    say: 'Elem checks whether T is an array; if so, infer E extracts the element type, otherwise it keeps T.',
  },
  {
    name: 'Distribute',
    code: "type NonEmpty<T> = T extends null | undefined ? never : T;\nconst c: NonEmpty<string | null | undefined> = 'ok';\nconsole.log(c);",
    mark: ['never : T'],
    result: 'ok',
    say: 'Over a union, a conditional type runs on each member separately; null and undefined become never and drop out.',
  },
];
