// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Getter and setter',
    code: "const user = {\n  first: 'Ana',\n  last: 'Silva',\n  get fullName() {\n    return `${this.first} ${this.last}`;\n  },\n  set fullName(value) {\n    [this.first, this.last] = value.split(' ');\n  },\n};\nconsole.log(user.fullName);\nuser.fullName = 'Bia Costa';\nconsole.log(user.first, user.last);",
    mark: ['get fullName()', 'set fullName(value)'],
    result: 'Ana Silva\nBia Costa',
    say: 'fullName looks like a property, but reading it runs the getter and assigning it runs the setter.',
  },
  {
    name: 'Default descriptor',
    code: "const item = { id: 1 };\nconsole.log(Object.getOwnPropertyDescriptor(item, 'id'));",
    mark: ['getOwnPropertyDescriptor'],
    result: '{ value: 1, writable: true, enumerable: true, configurable: true }',
    say: 'A normal property starts with all three flags set to true.',
  },
  {
    name: 'defineProperty',
    code: "const item = {};\nObject.defineProperty(item, 'id', { value: 1 });\nconsole.log(Object.keys(item), item.id);\nconsole.log(Object.getOwnPropertyDescriptor(item, 'id'));",
    mark: ['Object.defineProperty'],
    result: '[] 1\n{ value: 1, writable: false, enumerable: false, configurable: false }',
    say: 'Object.defineProperty defaults writable, enumerable and configurable to false.',
  },
  {
    name: 'Non-enumerable',
    code: "const item = { a: 1 };\nObject.defineProperty(item, 'hidden', { value: 2, enumerable: false });\nconsole.log(Object.keys(item), item.hidden);",
    mark: ['enumerable: false'],
    result: "[ 'a' ] 2",
    say: 'When enumerable is false, Object.keys, for...in and JSON.stringify skip the key, though direct reads still work.',
  },
];
