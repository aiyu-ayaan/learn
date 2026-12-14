import { step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const caveat = 'This is a simplified illustration. A real list or tuple stores references to its numbers, and has a header that is not drawn.';

export const traces = [
  trace('A list', `a = [1, 2]
b = a
a += [3]
print(a, b)`, [
    step(1, { main: [name('a', 'A')] }, [object('A', [1, 2], 2)], 'A list is made, and a refers to it.'),
    step(2, { main: [name('a', 'A'), name('b', 'A')] }, [object('A', [1, 2], 2)], 'b is a second name for the same list.'),
    step(3, { main: [name('a', 'A'), name('b', 'A')] }, [object('A', [1, 2, 3], 2)], 'A list can change. += puts the 3 into this list, and b sees it.'),
    step(4, { main: [name('a', 'A'), name('b', 'A')] }, [object('A', [1, 2, 3], 2)], 'One list, printed twice.', '[1, 2, 3] [1, 2, 3]'),
  ], caveat),
  trace('A tuple', `a = (1, 2)
b = a
a += (3,)
print(a, b)`, [
    step(1, { main: [name('a', 'A')] }, [object('A', [1, 2], 2)], 'A tuple is made, and a refers to it.'),
    step(2, { main: [name('a', 'A'), name('b', 'A')] }, [object('A', [1, 2], 2)], 'b is a second name for the same tuple.'),
    step(3, { main: [name('a', 'B'), name('b', 'A')] }, [object('A', [1, 2], 2), object('B', [1, 2, 3], 2)], 'A tuple cannot change. += makes a new one, and ties only a to it.'),
    step(4, { main: [name('a', 'B'), name('b', 'A')] }, [object('A', [1, 2], 2), object('B', [1, 2, 3], 2)], 'b still refers to the old tuple.', '(1, 2, 3) (1, 2)'),
  ], caveat),
];
