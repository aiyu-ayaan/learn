// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Literal',
    code: "const user = { name: 'Ana', score: 10 };\nconsole.log(user.name, user['score']);",
    mark: ['user.name', "user['score']"],
    result: 'Ana 10',
    say: 'Dot notation and bracket notation read the same property. Brackets take a string expression.',
  },
  {
    name: 'Shorthand',
    code: "const name = 'Ana';\nconst score = 10;\nconst user = { name, score };\nconsole.log(user);",
    mark: ['{ name, score }'],
    result: "{ name: 'Ana', score: 10 }",
    say: 'When the variable name matches the key name, write { name } instead of { name: name }.',
  },
  {
    name: 'Computed key',
    code: "const key = 'points';\nconst stats = { [key]: 42 };\nconsole.log(stats.points, stats['points']);",
    mark: ['[key]: 42'],
    result: '42 42',
    say: 'Square brackets around a key evaluate the expression inside. The key becomes "points", not "key".',
  },
  {
    name: 'Method',
    code: "const user = {\n  name: 'Ana',\n  greet() { return `Hi, ${this.name}`; },\n};\nconsole.log(user.greet());",
    mark: ['greet()'],
    result: 'Hi, Ana',
    say: 'A function on an object can omit ": function" and use method shorthand.',
  },
  {
    name: 'Missing and in',
    code: "const user = { name: 'Ana' };\nconsole.log(user.age, 'age' in user, 'name' in user);",
    mark: ['user.age', "'age' in user"],
    result: 'undefined false true',
    say: 'Reading a missing key returns undefined instead of throwing. Use "in" to check if a key exists.',
  },
  {
    name: 'Delete',
    code: "const user = { name: 'Ana', temp: 1 };\ndelete user.temp;\nconsole.log(user, 'temp' in user);",
    mark: ['delete user.temp'],
    result: "{ name: 'Ana' } false",
    say: 'delete removes the key and its value from the object.',
  },
];
