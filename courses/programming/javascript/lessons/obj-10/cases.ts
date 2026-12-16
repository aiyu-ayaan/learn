// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Watch reads and writes',
    code: "const target = { count: 0 };\nconst log = [];\nconst p = new Proxy(target, {\n  get(obj, prop, receiver) {\n    log.push(`get ${String(prop)}`);\n    return Reflect.get(obj, prop, receiver);\n  },\n  set(obj, prop, value, receiver) {\n    log.push(`set ${String(prop)}=${value}`);\n    return Reflect.set(obj, prop, value, receiver);\n  },\n});\np.count = 1;\nconsole.log(p.count, log);",
    mark: ['new Proxy', 'Reflect.get', 'Reflect.set'],
    result: "1 [ 'set count=1', 'get count' ]",
    say: 'Every read and write on p passes through the handler traps, then Reflect forwards the normal behaviour to target.',
  },
  {
    name: 'Validation',
    code: "const user = new Proxy({ age: 20 }, {\n  set(obj, prop, value, receiver) {\n    if (prop === 'age' && value < 0) {\n      throw new RangeError('age must be non-negative');\n    }\n    return Reflect.set(obj, prop, value, receiver);\n  },\n});\nuser.age = 25;\nconsole.log(user.age);",
    mark: ['throw new RangeError'],
    result: '25',
    say: 'The set trap checks the new value before Reflect.set writes it to the target object.',
  },
  {
    name: 'Default value',
    code: "const defaults = new Proxy({ host: 'localhost' }, {\n  get(obj, prop, receiver) {\n    return prop in obj ? Reflect.get(obj, prop, receiver) : 'unset';\n  },\n});\nconsole.log(defaults.host, defaults.port);",
    mark: ['prop in obj'],
    result: 'localhost unset',
    say: 'When port is missing on the target object, the get trap returns "unset" instead of undefined.',
  },
];
