// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Function in',
    code: 'function repeat(n, action) {\n  for (let i = 0; i < n; i++) action(i);\n}\nconst out = [];\nrepeat(3, (i) => out.push(i * 10));\nconsole.log(out);',
    mark: ['action', '(i) => out.push(i * 10)'],
    result: '[ 0, 10, 20 ]',
    say: 'repeat takes a callback function as an argument and calls it once per round.',
  },
  {
    name: 'Function out',
    code: 'function multiplyBy(factor) {\n  return (x) => x * factor;\n}\nconst triple = multiplyBy(3);\nconsole.log(triple(4), triple(10));',
    mark: ['return (x) => x * factor'],
    result: '12 30',
    say: 'multiplyBy returns a new function that remembers factor via a closure.',
  },
  {
    name: 'Wrapper (once)',
    code: 'function once(fn) {\n  let ran = false;\n  let result;\n  return (...args) => {\n    if (!ran) { ran = true; result = fn(...args); }\n    return result;\n  };\n}\nlet calls = 0;\nconst init = once(() => ++calls);\nconsole.log(init(), init(), calls);',
    mark: ['once(fn)'],
    result: '1 1 1',
    say: 'once takes a function in and returns a new function out, adding memory without changing the original.',
  },
];
