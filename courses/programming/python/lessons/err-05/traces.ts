// Results from real runs with Python 3.14.6.
import { step, trace } from '../../../rust/memory.ts';
import { name } from '../../../names.ts';
import type { Allocation, Field } from '../../../../../src/lib/trace.ts';

const caveat = 'This is a simplified illustration. Classes, methods, and booleans live on the heap too, and each frame holds references to them.';
const boolField = (key: string, val: boolean): Field => ({ name: key, bytes: 8, text: val ? 'True' : 'False' });
const box = (id: string, open: boolean): Allocation => ({
  id,
  state: 'live',
  cells: [boolField('open', open)],
});

export const traces = [
  trace('Normal exit', `class Box:
    def __init__(self):
        self.open = False

    def __enter__(self):
        self.open = True
        return self

    def __exit__(self, exc_type, exc, tb):
        self.open = False
        return False

b = Box()
with b as handle:
    print("inside:", handle.open)
print("after:", b.open)`, [
    step(13, { main: [name('b', 'B')] }, [box('B', false)], 'Box() creates an instance with open = False.'),
    step(14, { main: [name('b', 'B')] }, [box('B', false)], 'with calls b.__enter__() before running the block.'),
    step(6, { main: [name('b', 'B')], __enter__: [name('self', 'B')] }, [box('B', true)], '__enter__ sets self.open = True.'),
    step(7, { main: [name('b', 'B')], __enter__: [name('self', 'B')] }, [box('B', true)], '__enter__ returns self, which with binds to handle.'),
    step(15, { main: [name('b', 'B'), name('handle', 'B')] }, [box('B', true)], 'Inside the with block, handle.open is True.', 'inside: True'),
    step(10, { main: [name('b', 'B'), name('handle', 'B')], __exit__: [name('self', 'B')] }, [box('B', false)], 'Leaving the with block calls b.__exit__(None, None, None), setting open = False.'),
    step(11, { main: [name('b', 'B'), name('handle', 'B')], __exit__: [name('self', 'B')] }, [box('B', false)], '__exit__ returns False (no error to suppress) and its frame pops.'),
    step(16, { main: [name('b', 'B'), name('handle', 'B')] }, [box('B', false)], 'After with, b.open is False.', 'inside: True\nafter: False'),
  ], caveat),
  trace('Exit on exception', `class Box:
    def __init__(self):
        self.open = False

    def __enter__(self):
        self.open = True
        return self

    def __exit__(self, exc_type, exc, tb):
        self.open = False
        print("exit saw:", exc_type.__name__)
        return False

b = Box()
try:
    with b as handle:
        1 / 0
except ZeroDivisionError:
    print("after:", b.open)`, [
    step(14, { main: [name('b', 'B')] }, [box('B', false)], 'Box() creates an instance with open = False.'),
    step(16, { main: [name('b', 'B')] }, [box('B', false)], 'try enters with b as handle, calling b.__enter__().'),
    step(6, { main: [name('b', 'B')], __enter__: [name('self', 'B')] }, [box('B', true)], '__enter__ sets open = True and returns self.'),
    step(17, { main: [name('b', 'B'), name('handle', 'B')] }, [box('B', true)], '1 / 0 raises ZeroDivisionError inside the with block.'),
    step(10, { main: [name('b', 'B'), name('handle', 'B')], __exit__: [name('self', 'B')] }, [box('B', false)], 'Before unwinding to try, Python calls b.__exit__ with the error type, setting open = False.'),
    step(11, { main: [name('b', 'B'), name('handle', 'B')], __exit__: [name('self', 'B')] }, [box('B', false)], '__exit__ prints the error name.', 'exit saw: ZeroDivisionError'),
    step(12, { main: [name('b', 'B'), name('handle', 'B')], __exit__: [name('self', 'B')] }, [box('B', false)], '__exit__ returns False, so ZeroDivisionError continues unwinding.'),
    step(18, { main: [name('b', 'B'), name('handle', 'B')] }, [box('B', false)], 'except ZeroDivisionError catches the error.'),
    step(19, { main: [name('b', 'B'), name('handle', 'B')] }, [box('B', false)], 'b.open is already False because __exit__ ran on the way out.', 'exit saw: ZeroDivisionError\nafter: False'),
  ], caveat),
];
