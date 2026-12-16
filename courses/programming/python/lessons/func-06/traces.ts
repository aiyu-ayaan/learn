// Results from real runs with Python 3.14.6.
import { step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';
import type { Local } from '../../../../../src/lib/trace.ts';

const caveat = 'This is a simplified illustration. A closure stores a cell object for each captured variable, and function objects live on the heap too.';
const val = (id: string, label: string, text: string | number): Local => ({
  id,
  name: label,
  type: '',
  state: 'live',
  fields: [{ bytes: 8, text: String(text) }],
});

export const traces = [
  trace('A closure keeps a cell', `def make_adder(n):
    def add(x):
        return x + n
    return add

add10 = make_adder(10)
print(add10(5))`, [
    step(6, { main: [] }, [], 'main calls make_adder(10).'),
    step(1, { main: [], make_adder: [name('n', 'N')] }, [object('N', [10], 2)], 'make_adder binds n in a shared cell so an inner function can keep it.'),
    step(4, { main: [], make_adder: [name('n', 'N'), name('add', 'F')] }, [object('N', [10], 2), object('F', ['add (n->N)'], 3)], 'def add creates a closure that holds a reference to cell N.'),
    step(6, { main: [name('add10', 'F')] }, [object('N', [10], 2), object('F', ['add (n->N)'], 3)], 'make_adder returns add. Its frame disappears, but cell N stays alive.'),
    step(7, { main: [name('add10', 'F')], add: [val('add.x', 'x', 5)] }, [object('N', [10], 2), object('F', ['add (n->N)'], 3)], 'add10(5) reads x (5) and n from cell N (10), returning 15.'),
    step(7, { main: [name('add10', 'F')] }, [object('N', [10], 2), object('F', ['add (n->N)'], 3)], 'print shows 15.', '15'),
  ], caveat),
  trace('Late binding in a loop', `funcs = []
for i in range(3):
    def f():
        return i
    funcs.append(f)
print([fn() for fn in funcs])`, [
    step(1, { main: [name('funcs', 'L')] }, [object('L', ['empty'], 2)], 'funcs starts as an empty list.'),
    step(2, { main: [name('funcs', 'L'), name('i', 'I')] }, [object('L', ['empty'], 2), object('I', [0], 2)], 'First pass: i cell holds 0.'),
    step(5, { main: [name('funcs', 'L'), name('i', 'I')] }, [object('L', ['f0'], 2), object('I', [0], 2)], 'f0 closes over cell I (not the number 0).'),
    step(2, { main: [name('funcs', 'L'), name('i', 'I')] }, [object('L', ['f0'], 2), object('I', [1], 2)], 'Second pass: the same cell I now holds 1.'),
    step(5, { main: [name('funcs', 'L'), name('i', 'I')] }, [object('L', ['f0', 'f1'], 2), object('I', [1], 2)], 'f1 closes over the same cell I.'),
    step(2, { main: [name('funcs', 'L'), name('i', 'I')] }, [object('L', ['f0', 'f1'], 2), object('I', [2], 2)], 'Third pass: cell I now holds 2.'),
    step(5, { main: [name('funcs', 'L'), name('i', 'I')] }, [object('L', ['f0', 'f1', 'f2'], 2), object('I', [2], 2)], 'All three functions point to the same cell I.'),
    step(6, { main: [name('funcs', 'L'), name('i', 'I')] }, [object('L', ['f0', 'f1', 'f2'], 2), object('I', [2], 2)], 'When called, each reads cell I right now: 2.', '[2, 2, 2]'),
  ], caveat),
  trace('Fixing it with a default', `funcs = []
for i in range(3):
    def f(i=i):
        return i
    funcs.append(f)
print([fn() for fn in funcs])`, [
    step(1, { main: [name('funcs', 'L')] }, [object('L', ['empty'], 2)], 'funcs starts empty.'),
    step(5, { main: [name('funcs', 'L'), val('main.i', 'i', 0)] }, [object('L', ['f(0)'], 2)], 'Pass 0: default i=i copies the current value 0 onto f.'),
    step(5, { main: [name('funcs', 'L'), val('main.i', 'i', 1)] }, [object('L', ['f(0)', 'f(1)'], 2)], 'Pass 1: default i=i binds 1 onto the second function.'),
    step(5, { main: [name('funcs', 'L'), val('main.i', 'i', 2)] }, [object('L', ['f(0)', 'f(1)', 'f(2)'], 2)], 'Pass 2: default i=i binds 2 onto the third function.'),
    step(6, { main: [name('funcs', 'L'), val('main.i', 'i', 2)] }, [object('L', ['f(0)', 'f(1)', 'f(2)'], 2)], 'Each function returns its own saved default.', '[0, 1, 2]'),
  ], caveat),
];
