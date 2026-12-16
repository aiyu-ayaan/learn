// Results from real runs with Node v26.9.0.
import { step, trace, value } from '../../../rust/memory.ts';

const modCode = "console.log('counter evaluated');\\nexport let count = 0;\\nexport function inc() { count += 1; }\\n";
const caveat = 'This is a simplified illustration. A module namespace object exposes live getters for exported bindings rather than copying values.';

const binding = (id: string, name: string, countVal: string) =>
  value(name, 'module', [{ name: 'count', bytes: 8, to: { alloc: 'counter' }, via: 'shared' }], { id });

const counterAlloc = (n: string) => ({
  id: 'counter',
  state: 'live' as const,
  cells: [{ name: 'count', bytes: 8, text: n }],
});

export const traces = [
  trace('One evaluation, live binding', `const modUrl = 'data:text/javascript,' + encodeURIComponent(
  "${modCode}"
);
const m1 = await import(modUrl);
const m2 = await import(modUrl);
console.log('same:', m1 === m2);
console.log('before:', m1.count, m2.count);
m1.inc();
console.log('after:', m1.count, m2.count);`, [
    step(1, { main: [value('modUrl', 'string', [{ bytes: 8, text: 'data:...' }])] }, [], 'Build a module URL so two imports can load the exact same module.'),
    step(4, { main: [value('modUrl', 'string', [{ bytes: 8, text: 'data:...' }]), binding('m1', 'm1', '0')] }, [counterAlloc('0')], 'First import: the module runs once, prints "counter evaluated", and sets count to 0.', 'counter evaluated'),
    step(5, { main: [value('modUrl', 'string', [{ bytes: 8, text: 'data:...' }]), binding('m1', 'm1', '0'), { ...binding('m2', 'm2', '0'), copiedFrom: 'm1' }] }, [counterAlloc('0')], 'Second import: the module is cached, so it does not run again and m2 points to the same module.', 'counter evaluated'),
    step(6, { main: [value('modUrl', 'string', [{ bytes: 8, text: 'data:...' }]), binding('m1', 'm1', '0'), binding('m2', 'm2', '0')] }, [counterAlloc('0')], 'm1 === m2 is true: both names point to the same module instance.', 'counter evaluated\nsame: true'),
    step(7, { main: [value('modUrl', 'string', [{ bytes: 8, text: 'data:...' }]), binding('m1', 'm1', '0'), binding('m2', 'm2', '0')] }, [counterAlloc('0')], 'Both m1.count and m2.count read 0 from the single module scope.', 'counter evaluated\nsame: true\nbefore: 0 0'),
    step(8, { main: [value('modUrl', 'string', [{ bytes: 8, text: 'data:...' }]), binding('m1', 'm1', '1'), binding('m2', 'm2', '1')] }, [counterAlloc('1')], 'm1.inc() updates count inside the module from 0 to 1.', 'counter evaluated\nsame: true\nbefore: 0 0'),
    step(9, { main: [value('modUrl', 'string', [{ bytes: 8, text: 'data:...' }]), binding('m1', 'm1', '1'), binding('m2', 'm2', '1')] }, [counterAlloc('1')], 'Because ES module exports are live bindings, m2.count also reads 1.', 'counter evaluated\nsame: true\nbefore: 0 0\nafter: 1 1'),
  ], caveat),
];
