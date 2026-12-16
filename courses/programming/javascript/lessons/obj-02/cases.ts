// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Inherited',
    code: "const base = { role: 'guest' };\nconst user = Object.create(base);\nconsole.log(user.role, Object.hasOwn(user, 'role'), 'role' in user);",
    mark: ['Object.create(base)', 'user.role'],
    result: 'guest false true',
    say: 'user has no role of its own, so JavaScript follows the prototype link to base. "in" checks the whole chain.',
  },
  {
    name: 'Shadowing',
    code: "const base = { role: 'guest' };\nconst user = Object.create(base);\nuser.role = 'admin';\nconsole.log(user.role, base.role, Object.hasOwn(user, 'role'));",
    mark: ["user.role = 'admin'"],
    result: 'admin guest true',
    say: 'Writing user.role creates an own property on user. base.role is untouched, and user.role now shadows it.',
  },
  {
    name: 'Object.prototype',
    code: 'const a = { n: 1 };\nconsole.log(typeof a.toString);\nconsole.log(Object.getPrototypeOf(a) === Object.prototype);\nconsole.log(Object.getPrototypeOf(Object.prototype));',
    mark: ['a.toString', 'Object.prototype'],
    result: 'function\ntrue\nnull',
    say: 'Plain objects link to Object.prototype, which holds toString. That prototype links to null, ending the chain.',
  },
  {
    name: 'Null prototype',
    code: "const dict = Object.create(null);\ndict.toString = 'ok';\nconsole.log(dict.toString, Object.getPrototypeOf(dict));",
    mark: ['Object.create(null)'],
    result: 'ok null',
    say: 'An object with a null prototype has no inherited keys at all, so key names like "toString" cannot clash.',
  },
  {
    name: 'Shared object',
    code: "const base = { tags: ['js'] };\nconst user = Object.create(base);\nuser.tags.push('web');\nconsole.log(user.tags, base.tags);",
    mark: ['user.tags.push'],
    result: "[ 'js', 'web' ] [ 'js', 'web' ]",
    say: 'user.tags only reads the array from base and mutates it in place. No own property is created on user.',
  },
];
