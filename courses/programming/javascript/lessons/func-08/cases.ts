// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Method call',
    code: "const user = {\n  name: 'Ana',\n  say() { return this.name; },\n};\nconsole.log(user.say());",
    mark: ['user.say()'],
    result: 'Ana',
    say: 'Called with a dot: this is the object before the dot (user).',
  },
  {
    name: 'Plain call',
    code: 'function show() {\n  return this;\n}\nconsole.log(show());',
    mark: ['show()'],
    result: 'undefined',
    say: 'Called without an object in strict mode (and ES modules): this is undefined.',
  },
  {
    name: 'new call',
    code: "function User(name) {\n  this.name = name;\n}\nconsole.log(new User('Bo').name);",
    mark: ["new User('Bo')"],
    result: 'Bo',
    say: 'Called with new: JavaScript creates a fresh empty object and binds this to it.',
  },
  {
    name: 'Arrow',
    code: "const timer = {\n  name: 'Tea',\n  later() {\n    const arrow = () => this.name;\n    return arrow();\n  },\n};\nconsole.log(timer.later());",
    mark: ['() => this.name'],
    result: 'Tea',
    say: 'An arrow function has no this of its own. It uses the this from the enclosing later() call.',
  },
  {
    name: 'Lost method',
    code: "const user = { name: 'Ana', say() { return this.name; } };\nconst fn = user.say;\nconsole.log(fn());",
    mark: ['const fn = user.say;', 'fn()'],
    result: "TypeError: Cannot read properties of undefined (reading 'name')",
    say: 'Saving user.say in a variable loses the dot. Calling fn() is a plain call, so this is undefined.',
  },
];
