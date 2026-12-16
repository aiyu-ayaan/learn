// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'call',
    code: "function greet(greeting, punctuation) {\n  return `${greeting}, ${this.name}${punctuation}`;\n}\nconst user = { name: 'Ana' };\nconsole.log(greet.call(user, 'Hello', '!'));",
    mark: ["greet.call(user, 'Hello', '!')"],
    result: 'Hello, Ana!',
    say: 'call runs the function right away with this set to user and arguments passed one by one.',
  },
  {
    name: 'apply',
    code: "function greet(greeting, punctuation) {\n  return `${greeting}, ${this.name}${punctuation}`;\n}\nconst user = { name: 'Ana' };\nconsole.log(greet.apply(user, ['Hi', '.']));",
    mark: ["greet.apply(user, ['Hi', '.'])"],
    result: 'Hi, Ana.',
    say: 'apply also runs the function right away, taking the remaining arguments as an array.',
  },
  {
    name: 'bind',
    code: "function greet(greeting, punctuation) {\n  return `${greeting}, ${this.name}${punctuation}`;\n}\nconst user = { name: 'Ana' };\nconst greetAna = greet.bind(user, 'Hey');\nconsole.log(greetAna('?'));",
    mark: ["greet.bind(user, 'Hey')"],
    result: 'Hey, Ana?',
    say: 'bind does not call greet yet. It returns a new function with this locked to user (and optional leading arguments).',
  },
  {
    name: 'Arrow ignores it',
    code: "const user = { name: 'Ana' };\nconst arrow = () => this;\nconsole.log(arrow.call(user));",
    mark: ['arrow.call(user)'],
    result: 'undefined',
    say: 'Arrow functions have no own this, so call, apply, and bind cannot change their this.',
  },
];
