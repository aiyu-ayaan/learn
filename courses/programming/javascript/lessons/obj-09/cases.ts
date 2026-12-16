// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'What survives',
    code: "const data = {\n  name: 'Ana',\n  age: undefined,\n  greet() {},\n  [Symbol('id')]: 1,\n  joined: new Date('2026-01-01T00:00:00.000Z'),\n};\nconsole.log(JSON.stringify(data));",
    mark: ['JSON.stringify(data)'],
    result: '{"name":"Ana","joined":"2026-01-01T00:00:00.000Z"}',
    say: 'undefined properties, functions and symbol keys are dropped. Date becomes an ISO text string.',
  },
  {
    name: 'Reviver',
    code: 'const raw = \'{"name":"Ana","joined":"2026-01-01T00:00:00.000Z"}\';\nconst parsed = JSON.parse(raw, (key, value) =>\n  key === \'joined\' ? new Date(value) : value\n);\nconsole.log(parsed.joined instanceof Date, parsed.joined.getUTCFullYear());',
    mark: ['(key, value) =>'],
    result: 'true 2026',
    say: 'A reviver function runs for each parsed key and value, letting you turn strings back into Date objects.',
  },
  {
    name: 'Replacer list',
    code: "const user = { name: 'Ana', password: 'secret' };\nconsole.log(JSON.stringify(user, ['name']));",
    mark: ["['name']"],
    result: '{"name":"Ana"}',
    say: 'Passing an array as the second argument to JSON.stringify keeps only the listed keys.',
  },
];
