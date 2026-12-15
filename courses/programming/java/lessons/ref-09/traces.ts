import { step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';
import type { Allocation } from '../../../../../src/lib/trace.ts';

const ints = (id: string, n: number, extra: Partial<Allocation> = {}) => object(id, [n], 4, extra);
const rows = (id: string, a: string, b: string, extra: Partial<Allocation> = {}): Allocation => ({
  id, state: 'live', cells: [a, b].map((t) => ({ bytes: 8, to: { alloc: t }, via: 'shared' as const })), ...extra,
});
const caveat = 'One square is one byte. This is an illustration: the header of an array is not drawn, and a reference may take 4 bytes in the JVM.';
const A = name('a', 'A');

export const traces = [
  trace('clone: shallow', `int[][] a = {{1}, {2}};
int[][] b = a.clone();
b[0][0] = 9;
System.out.println(a[0][0]);`, [
    step(1, { main: [A] }, [rows('A', 'X', 'Y'), ints('X', 1), ints('Y', 2)], 'a leads to an array of two references. Each leads to a small array.'),
    step(2, { main: [A, name('b', 'B')] }, [rows('A', 'X', 'Y'), rows('B', 'X', 'Y', { copiedFrom: 'A' }), ints('X', 1), ints('Y', 2)], 'clone copies the outer array: two new references, and the same two inner arrays.'),
    step(3, { main: [A, name('b', 'B')] }, [rows('A', 'X', 'Y'), rows('B', 'X', 'Y'), ints('X', 9), ints('Y', 2)], 'b[0] leads to X, which a[0] leads to as well. The 9 shows in both.'),
    step(4, { main: [A, name('b', 'B')] }, [rows('A', 'X', 'Y'), rows('B', 'X', 'Y'), ints('X', 9), ints('Y', 2)], 'The copy was shallow: only the first level was copied.', '9'),
  ], caveat),
  trace('clone each row: deep', `int[][] a = {{1}, {2}};
int[][] b = {a[0].clone(), a[1].clone()};
b[0][0] = 9;
System.out.println(a[0][0]);`, [
    step(1, { main: [A] }, [rows('A', 'X', 'Y'), ints('X', 1), ints('Y', 2)], 'a leads to an array of two references. Each leads to a small array.'),
    step(2, { main: [A, name('b', 'B')] }, [rows('A', 'X', 'Y'), rows('B', 'P', 'Q'), ints('X', 1), ints('Y', 2), ints('P', 1, { copiedFrom: 'X' }), ints('Q', 2, { copiedFrom: 'Y' })], 'Each row is cloned, and the outer array holds the clones. Nothing is shared.'),
    step(3, { main: [A, name('b', 'B')] }, [rows('A', 'X', 'Y'), rows('B', 'P', 'Q'), ints('X', 1), ints('Y', 2), ints('P', 9), ints('Q', 2)], 'The 9 goes into the clone only.'),
    step(4, { main: [A, name('b', 'B')] }, [rows('A', 'X', 'Y'), rows('B', 'P', 'Q'), ints('X', 1), ints('Y', 2), ints('P', 9), ints('Q', 2)], 'a is untouched. This is a deep copy: every level was copied.', '1'),
  ], caveat),
];
