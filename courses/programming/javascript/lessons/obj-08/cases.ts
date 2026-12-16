// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Combine abilities',
    code: "const canWalk = (state) => ({\n  walk() { return `${state.name} walks`; },\n});\nconst canSwim = (state) => ({\n  swim() { return `${state.name} swims`; },\n});\nfunction createDuck(name) {\n  const state = { name };\n  return { ...canWalk(state), ...canSwim(state) };\n}\nconst d = createDuck('Pip');\nconsole.log(d.walk(), '|', d.swim());",
    mark: ['...canWalk(state)', '...canSwim(state)'],
    result: 'Pip walks | Pip swims',
    say: 'createDuck picks only the abilities it needs and shares one state object through closures.',
  },
  {
    name: 'Inject a helper',
    code: "function createLogger(prefix) {\n  return { log(msg) { return `[${prefix}] ${msg}`; } };\n}\nfunction createStore(logger) {\n  const items = [];\n  return {\n    add(x) { items.push(x); return logger.log(`added ${x}`); },\n    count() { return items.length; },\n  };\n}\nconst store = createStore(createLogger('cart'));\nconsole.log(store.add('tea'), store.count());",
    mark: ['createStore(logger)'],
    result: '[cart] added tea 1',
    say: 'Passing logger as an argument lets you swap it in tests without changing createStore or using extends.',
  },
];
