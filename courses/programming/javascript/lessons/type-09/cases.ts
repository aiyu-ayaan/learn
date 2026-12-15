import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: 'Unique', code: "const a = Symbol('id');\nconst b = Symbol('id');\nconsole.log(a === b, a.description);", mark: ["Symbol('id')"], result: 'false id', say: 'Every call makes a new value. The text is only a label for people.' },
  { name: 'Symbol.for', code: "console.log(Symbol.for('id') === Symbol.for('id'));", mark: ['Symbol.for'], result: 'true', say: 'Symbol.for looks in a registry shared by the whole program, so the same name gives the same symbol.' },
  { name: 'As a key', code: "const id = Symbol('id');\nconst user = { name: 'Ana', [id]: 42 };\nconsole.log(user[id], user.id);", mark: ['[id]', 'user[id]'], result: '42 undefined', say: 'The key is the symbol, not the text "id". user.id looks for another key.' },
  { name: 'Hidden', code: "const id = Symbol('id');\nconst user = { name: 'Ana', [id]: 42 };\nconsole.log(Object.keys(user), JSON.stringify(user));", mark: ['Object.keys(user)', 'JSON.stringify(user)'], result: "[ 'name' ] {\"name\":\"Ana\"}", say: 'Loops, Object.keys and JSON skip symbol keys. The key exists, and most code never sees it.' },
  { name: 'Find it', code: "const id = Symbol('id');\nconst user = { name: 'Ana', [id]: 42 };\nconsole.log(Object.getOwnPropertySymbols(user));", mark: ['Object.getOwnPropertySymbols'], result: '[ Symbol(id) ]', say: 'Hidden is not private. One function lists the symbol keys.' },
  { name: 'Iterator', code: 'const range = {\n  [Symbol.iterator]() {\n    let n = 1;\n    return { next: () => (n <= 3 ? { value: n++, done: false } : { value: undefined, done: true }) };\n  },\n};\nconsole.log([...range]);', mark: ['Symbol.iterator'], result: '[ 1, 2, 3 ]', say: 'A well-known symbol is a key that the language itself looks for. for...of and spread look for Symbol.iterator.' },
  { name: 'As text', code: "const id = Symbol('id');\nconsole.log(`${id}`);", mark: ['${id}'], result: 'TypeError: Cannot convert a Symbol value to a string', say: 'A symbol never turns into text by accident. Use id.toString() or id.description.' },
];
