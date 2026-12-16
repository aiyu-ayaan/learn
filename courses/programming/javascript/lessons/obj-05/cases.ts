// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Class is a function',
    code: 'class Counter {\n  constructor(n) { this.n = n; }\n  inc() { this.n += 1; }\n}\nconsole.log(typeof Counter);',
    mark: ['typeof Counter'],
    result: 'function',
    say: 'A class is not a separate kind of value. Under the hood, it is a constructor function.',
  },
  {
    name: 'Prototype link',
    code: 'class Counter {\n  constructor(n) { this.n = n; }\n  inc() { this.n += 1; }\n}\nconst c = new Counter(1);\nconsole.log(Object.getPrototypeOf(c) === Counter.prototype);\nconsole.log(c instanceof Counter);',
    mark: ['Counter.prototype'],
    result: 'true\ntrue',
    say: 'new Counter(1) links c to Counter.prototype. instanceof checks whether Counter.prototype is on the chain of c.',
  },
  {
    name: 'Where methods live',
    code: 'class Counter {\n  constructor(n) { this.n = n; }\n  inc() { this.n += 1; }\n}\nconst c = new Counter(1);\nconsole.log(Object.hasOwn(c, "inc"), Object.hasOwn(Counter.prototype, "inc"));\nconsole.log(Object.keys(c));',
    mark: ['Object.hasOwn(Counter.prototype, "inc")'],
    result: "false true\n[ 'n' ]",
    say: 'inc lives on Counter.prototype, not on c. Class methods are also non-enumerable, so Object.keys skips them.',
  },
  {
    name: 'Adding to prototype',
    code: 'class Counter {\n  constructor(n) { this.n = n; }\n}\nconst c = new Counter(1);\nCounter.prototype.double = function () { this.n *= 2; };\nc.double();\nconsole.log(c.n);',
    mark: ['Counter.prototype.double'],
    result: '2',
    say: 'Because c delegates to Counter.prototype, a method added there is found by existing instances too.',
  },
];
