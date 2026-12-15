import { step, trace } from '../../../rust/memory.ts';
import { name } from '../../../names.ts';
import type { Allocation, Field } from '../../../../../src/lib/trace.ts';

const caveat = 'This is a simplified illustration. A small number such as 1 is drawn inside its slot, but in Python it is an object that the slot refers to. The headers of the tuple and the lists are not drawn.';
const to = (alloc: string): Field => ({ bytes: 8, to: { alloc }, via: 'shared' });
const num = (n: number): Field => ({ bytes: 8, text: String(n) });
/** A tuple or a list: each cell is a number or a reference. */
const box = (id: string, cells: (number | string)[]): Allocation => ({
  id, state: 'live', cells: cells.map((c) => (typeof c === 'number' ? num(c) : to(c))),
});
const list = (id: string, ...n: number[]): Allocation => box(id, n);

export const traces = [
  trace('A list inside a tuple', `t = (1, [2])
t[1].append(3)
print(t)`, [
    step(1, { main: [name('t', 'T')] }, [box('T', [1, 'L']), list('L', 2)], 'The tuple has two slots. The second one refers to a list.'),
    step(2, { main: [name('t', 'T')] }, [box('T', [1, 'L']), list('L', 2, 3)], 'append changes the list. The tuple still holds the same two references.'),
    step(3, { main: [name('t', 'T')] }, [box('T', [1, 'L']), list('L', 2, 3)], 'The tuple prints with the changed list inside.', '(1, [2, 3])'),
  ], caveat),
  trace('Swap with a, b = b, a', `a = [1]
b = [2]
a, b = b, a
print(a, b)`, [
    step(1, { main: [name('a', 'X')] }, [list('X', 1)], 'a refers to a list.'),
    step(2, { main: [name('a', 'X'), name('b', 'Y')] }, [list('X', 1), list('Y', 2)], 'b refers to another list.'),
    step(3, { main: [name('a', 'Y'), name('b', 'X')] }, [list('X', 1), list('Y', 2)], 'Python builds the pair (b, a) first, then ties the names to its parts. The lists did not move. Only the names did.'),
    step(4, { main: [name('a', 'Y'), name('b', 'X')] }, [list('X', 1), list('Y', 2)], 'a is the list that b was.', '[2] [1]'),
  ], caveat),
  trace('t[1] += [3]', `t = (1, [2])
try:
    t[1] += [3]
except TypeError as e:
    print('error:', e)
print(t)`, [
    step(1, { main: [name('t', 'T')] }, [box('T', [1, 'L']), list('L', 2)], 'The tuple has a number and a list.'),
    step(3, { main: [name('t', 'T')] }, [box('T', [1, 'L']), list('L', 2, 3)], 'First, += extends the list in place. This step works.'),
    step(4, { main: [name('t', 'T')] }, [box('T', [1, 'L']), list('L', 2, 3)], 'Then Python tries to store the result in slot 1 of the tuple. A tuple does not allow that, and raises TypeError. The list stays changed.'),
    step(5, { main: [name('t', 'T')] }, [box('T', [1, 'L']), list('L', 2, 3)], 'The except block prints the error.', "error: 'tuple' object does not support item assignment"),
    step(6, { main: [name('t', 'T')] }, [box('T', [1, 'L']), list('L', 2, 3)], 'The tuple holds the same list, and the list has the 3.', "error: 'tuple' object does not support item assignment\n(1, [2, 3])"),
  ], caveat),
];
