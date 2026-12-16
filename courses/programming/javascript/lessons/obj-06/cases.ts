// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'extends and super',
    code: "class User {\n  constructor(name) { this.name = name; }\n  describe() { return `User: ${this.name}`; }\n}\nclass Admin extends User {\n  constructor(name, level) {\n    super(name);\n    this.level = level;\n  }\n  describe() {\n    return `${super.describe()} (level ${this.level})`;\n  }\n}\nconst a = new Admin('Ana', 2);\nconsole.log(a.describe());",
    mark: ['extends User', 'super(name)', 'super.describe()'],
    result: 'User: Ana (level 2)',
    say: 'super(name) runs User constructor first. Inside describe(), super.describe() calls the parent method with the same this.',
  },
  {
    name: 'Prototype link',
    code: "class User {}\nclass Admin extends User {}\nconst a = new Admin();\nconsole.log(a instanceof Admin, a instanceof User);\nconsole.log(Object.getPrototypeOf(Admin.prototype) === User.prototype);",
    mark: ['Admin.prototype', 'User.prototype'],
    result: 'true true\ntrue',
    say: 'extends links Admin.prototype to User.prototype, so a inherits from both.',
  },
];
