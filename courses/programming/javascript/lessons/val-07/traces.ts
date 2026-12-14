import { step, trace } from '../../../rust/memory.ts';
import { name } from '../../../names.ts';
import type { Allocation } from '../../../../../src/lib/trace.ts';

const caveat = 'This is a simplified illustration. Engines store the names of properties apart from the object, and that part is not drawn.';
const outer = (id: string, n: number, inner: string, copiedFrom?: string): Allocation => ({ id, state: 'live', copiedFrom, cells: [{ bytes: 4, text: `n: ${n}` }, { bytes: 6, text: 'inner', to: { alloc: inner }, via: 'shared' }] });
const inner = (id: string, m: number, copiedFrom?: string): Allocation => ({ id, state: 'live', copiedFrom, cells: [{ bytes: 4, text: `m: ${m}` }] });
const source = (copy: string) => `const a = { n: 1, inner: { m: 1 } };
const b = ${copy};
b.n = 2;
b.inner.m = 9;
console.log(a.n, a.inner.m);`;
const a = name('a', 'A');
const b = name('b', 'B');

export const traces = [
  trace('{ ...a }', source('{ ...a }'), [
    step(1, { main: [a] }, [outer('A', 1, 'X'), inner('X', 1)], 'The outer object holds a number, and a reference to the inner object.'),
    step(2, { main: [a, b] }, [outer('A', 1, 'X'), inner('X', 1), outer('B', 1, 'X', 'A')], 'The three dots copy each property. For inner, that is the reference.'),
    step(3, { main: [a, b] }, [outer('A', 1, 'X'), inner('X', 1), outer('B', 2, 'X')], 'b has its own n, so a does not change.'),
    step(4, { main: [a, b] }, [outer('A', 1, 'X'), inner('X', 9), outer('B', 2, 'X')], 'But there is only one inner object.'),
    step(5, { main: [a, b] }, [outer('A', 1, 'X'), inner('X', 9), outer('B', 2, 'X')], 'a shows the 9.', '1 9'),
  ], caveat),
  trace('structuredClone(a)', source('structuredClone(a)'), [
    step(1, { main: [a] }, [outer('A', 1, 'X'), inner('X', 1)], 'The outer object holds a number, and a reference to the inner object.'),
    step(2, { main: [a, b] }, [outer('A', 1, 'X'), inner('X', 1), outer('B', 1, 'Y', 'A'), inner('Y', 1, 'X')], 'structuredClone follows the reference, and copies the inner object too.'),
    step(3, { main: [a, b] }, [outer('A', 1, 'X'), inner('X', 1), outer('B', 2, 'Y'), inner('Y', 1)], 'b has its own n.'),
    step(4, { main: [a, b] }, [outer('A', 1, 'X'), inner('X', 1), outer('B', 2, 'Y'), inner('Y', 9)], 'And its own inner object.'),
    step(5, { main: [a, b] }, [outer('A', 1, 'X'), inner('X', 1), outer('B', 2, 'Y'), inner('Y', 9)], 'a has not changed at all.', '1 1'),
  ], caveat),
];
