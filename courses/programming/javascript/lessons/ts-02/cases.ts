// Results from real runs with tsc 6.0.3 and Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'typeof',
    code: "function format(id: string | number): string {\n  if (typeof id === 'string') {\n    return id.toUpperCase();\n  }\n  return id.toFixed(0);\n}\nconsole.log(format('ab'), format(7));",
    mark: ["typeof id === 'string'"],
    result: 'AB 7',
    say: 'Inside the if, id is narrowed to string. After the early return, TypeScript knows id must be number.',
  },
  {
    name: 'No check',
    code: 'function format(id: string | number): string {\n  return id.toUpperCase();\n}',
    mark: ['id.toUpperCase()'],
    result: "error TS2339: Property 'toUpperCase' does not exist on type 'string | number'.\n  Property 'toUpperCase' does not exist on type 'number'.",
    say: 'Before narrowing, TypeScript only allows operations that work on every member of the union.',
  },
  {
    name: 'in check',
    code: "type Fish = { swim: () => string };\ntype Bird = { fly: () => string };\nfunction move(pet: Fish | Bird): string {\n  if ('swim' in pet) return pet.swim();\n  return pet.fly();\n}\nconsole.log(move({ swim: () => 'splash' }));",
    mark: ["'swim' in pet"],
    result: 'splash',
    say: 'The in operator narrows object unions by checking whether a property exists.',
  },
  {
    name: 'switch tag',
    code: "type Shape =\n  | { kind: 'circle'; r: number }\n  | { kind: 'square'; side: number };\nfunction area(s: Shape): number {\n  switch (s.kind) {\n    case 'circle': return Math.PI * s.r * s.r;\n    case 'square': return s.side * s.side;\n  }\n}\nconsole.log(area({ kind: 'square', side: 4 }));",
    mark: ['s.kind'],
    result: '16',
    say: 'Checking the shared kind literal narrows s to the exact branch with its own fields.',
  },
  {
    name: 'Missing case',
    code: "type Shape =\n  | { kind: 'circle'; r: number }\n  | { kind: 'square'; side: number }\n  | { kind: 'line'; len: number };\nfunction area(s: Shape): number {\n  switch (s.kind) {\n    case 'circle': return Math.PI * s.r * s.r;\n    case 'square': return s.side * s.side;\n  }\n}",
    mark: ['area(s: Shape): number'],
    result: "error TS2366: Function lacks ending return statement and return type does not include 'undefined'.",
    say: 'Adding a third shape makes the switch incomplete, so TypeScript flags that a branch falls through.',
  },
];
