// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'for await...of',
    code: 'async function* ticks() {\n  for (let i = 1; i <= 3; i++) {\n    await Promise.resolve();\n    yield i;\n  }\n}\nfor await (const x of ticks()) {\n  console.log(x);\n}',
    mark: ['async function*', 'for await'],
    result: '1\n2\n3',
    say: 'for await...of waits for each next() promise to settle before running the loop body.',
  },
  {
    name: 'Manual next()',
    code: 'const it = ticks();\nconsole.log(await it.next());\nconsole.log(await it.next());',
    mark: ['await it.next()'],
    result: '{ value: 1, done: false }\n{ value: 2, done: false }',
    say: 'Calling next() on an async iterator returns a Promise that resolves to { value, done }.',
  },
  {
    name: 'break early',
    code: 'for await (const x of ticks()) {\n  console.log(x);\n  if (x === 2) break;\n}',
    mark: ['if (x === 2) break;'],
    result: '1\n2',
    say: 'break stops the loop immediately. The async generator never runs its third yield.',
  },
  {
    name: 'Array of promises',
    code: "const jobs = [Promise.resolve('a'), Promise.resolve('b')];\nfor await (const v of jobs) {\n  console.log(v);\n}",
    mark: ['for await'],
    result: 'a\nb',
    say: 'If an object has no [Symbol.asyncIterator](), for await...of falls back to [Symbol.iterator]() and awaits each value.',
  },
  {
    name: 'ReadableStream',
    code: "const stream = new ReadableStream({\n  start(c) { c.enqueue('one'); c.enqueue('two'); c.close(); }\n});\nfor await (const chunk of stream) {\n  console.log(chunk);\n}",
    mark: ['for await', 'stream'],
    result: 'one\ntwo',
    say: 'Web ReadableStream implements [Symbol.asyncIterator](), so you can read chunks with for await...of.',
  },
  {
    name: 'try / catch',
    code: "async function* failing() {\n  yield 'ok';\n  throw new Error('boom');\n}\ntry {\n  for await (const s of failing()) console.log(s);\n} catch (e) {\n  console.log(e.name + ': ' + e.message);\n}",
    mark: ['try', 'catch (e)'],
    result: 'ok\nError: boom',
    say: 'An error thrown inside an async generator rejects the next() promise and is caught by try...catch.',
  },
];
