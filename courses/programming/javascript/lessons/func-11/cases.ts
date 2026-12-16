// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'memoise (1 arg)',
    code: 'function memoise(fn) {\n  const cache = new Map();\n  return (arg) => {\n    if (cache.has(arg)) return cache.get(arg);\n    const result = fn(arg);\n    cache.set(arg, result);\n    return result;\n  };\n}\nlet runs = 0;\nconst slowSquare = memoise((n) => { runs++; return n * n; });\nconsole.log(slowSquare(5), slowSquare(5), slowSquare(6), runs);',
    mark: ['const cache = new Map()'],
    result: '25 25 36 2',
    say: 'The second slowSquare(5) hits the cache in the closure, so fn only ran twice.',
  },
  {
    name: 'memoise (many args)',
    code: 'function memoiseKey(fn, keyOf = (...args) => JSON.stringify(args)) {\n  const cache = new Map();\n  return (...args) => {\n    const key = keyOf(...args);\n    if (cache.has(key)) return cache.get(key);\n    const result = fn(...args);\n    cache.set(key, result);\n    return result;\n  };\n}\nlet runs = 0;\nconst add = memoiseKey((a, b) => { runs++; return a + b; });\nconsole.log(add(2, 3), add(2, 3), add(3, 2), runs);',
    mark: ['keyOf(...args)'],
    result: '5 5 5 2',
    say: 'Turning the argument list into a string key lets memoiseKey cache multi-argument calls.',
  },
  {
    name: 'debounce',
    code: "function debounce(fn, ms) {\n  let timer;\n  return (...args) => {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), ms);\n  };\n}\nconst log = [];\nconst save = debounce((text) => log.push(text), 30);\nsave('a'); save('ab'); save('abc');\nsetTimeout(() => console.log(log), 60);",
    mark: ['clearTimeout(timer)'],
    result: "[ 'abc' ]",
    say: 'Each call cancels the previous timer in the closure, so fn runs once after typing pauses.',
  },
];
