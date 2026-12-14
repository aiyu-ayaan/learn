import { step, trace } from '../../../rust/memory.ts';
import { name } from '../../../names.ts';
import type { Allocation } from '../../../../../src/lib/trace.ts';

const caveat = 'This is a simplified illustration. The numbers are drawn inside the inner lists, and the headers of the lists are not drawn.';
/** A list of lists: each cell refers to an inner list. */
const outer = (id: string, inner: string[], copiedFrom?: string): Allocation => ({ id, state: 'live', copiedFrom, cells: inner.map((alloc) => ({ bytes: 8, to: { alloc }, via: 'shared' })) });
const inner = (id: string, ...n: number[]): Allocation => ({ id, state: 'live', cells: n.map((x) => ({ bytes: 2, text: `${x}` })) });

export const traces = [
  trace('a[:]', `a = [[1], [2]]
b = a[:]
b[0].append(9)
print(a)`, [
    step(1, { main: [name('a', 'A')] }, [outer('A', ['X', 'Y']), inner('X', 1), inner('Y', 2)], 'The outer list does not contain the inner ones. It refers to them.'),
    step(2, { main: [name('a', 'A'), name('b', 'B')] }, [outer('A', ['X', 'Y']), inner('X', 1), inner('Y', 2), outer('B', ['X', 'Y'], 'A')], 'The copy has its own outer list. But the references in it lead to the same inner lists.'),
    step(3, { main: [name('a', 'A'), name('b', 'B')] }, [outer('A', ['X', 'Y']), inner('X', 1, 9), inner('Y', 2), outer('B', ['X', 'Y'])], 'The 9 goes into an inner list, and both outer lists lead there.'),
    step(4, { main: [name('a', 'A'), name('b', 'B')] }, [outer('A', ['X', 'Y']), inner('X', 1, 9), inner('Y', 2), outer('B', ['X', 'Y'])], 'a shows the change.', '[[1, 9], [2]]'),
  ], caveat),
  trace('deepcopy', `import copy
a = [[1], [2]]
b = copy.deepcopy(a)
b[0].append(9)
print(a)`, [
    step(2, { main: [name('a', 'A')] }, [outer('A', ['X', 'Y']), inner('X', 1), inner('Y', 2)], 'A list with two lists in it.'),
    step(3, { main: [name('a', 'A'), name('b', 'B')] }, [outer('A', ['X', 'Y']), inner('X', 1), inner('Y', 2), outer('B', ['V', 'W'], 'A'), { ...inner('V', 1), copiedFrom: 'X' }, { ...inner('W', 2), copiedFrom: 'Y' }], 'deepcopy follows every reference and copies what it finds.'),
    step(4, { main: [name('a', 'A'), name('b', 'B')] }, [outer('A', ['X', 'Y']), inner('X', 1), inner('Y', 2), outer('B', ['V', 'W']), inner('V', 1, 9), inner('W', 2)], 'The 9 goes into a list that only b leads to.'),
    step(5, { main: [name('a', 'A'), name('b', 'B')] }, [outer('A', ['X', 'Y']), inner('X', 1), inner('Y', 2), outer('B', ['V', 'W']), inner('V', 1, 9), inner('W', 2)], 'a has not changed.', '[[1], [2]]'),
  ], caveat),
];
