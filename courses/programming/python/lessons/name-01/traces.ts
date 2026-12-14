import { step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const caveat = 'This is a simplified illustration. A real Python object also stores its type and a count of references, and takes more room.';
const out = '6 5';
const five = object('A', [5], 2);
const six = object('B', [6], 2);

export const traces = [
  trace('Two names', `x = 5
y = x
x = 6
print(x, y)`, [
    step(1, { main: [name('x', 'A')] }, [five], 'The object 5 is in memory. The name x refers to it.'),
    step(2, { main: [name('x', 'A'), name('y', 'A')] }, [five], 'Python looks up what x refers to, and ties the name y to the same object.'),
    step(3, { main: [name('x', 'B'), name('y', 'A')] }, [five, six], 'x is tied to another object. The 5 has not changed, and y still refers to it.'),
    step(4, { main: [name('x', 'B'), name('y', 'A')] }, [five, six], 'Each name gives its object.', out),
  ], caveat),
  trace('Swap two names', `x = 5
y = 6
x, y = y, x
print(x, y)`, [
    step(1, { main: [name('x', 'A')] }, [five], 'x refers to 5.'),
    step(2, { main: [name('x', 'A'), name('y', 'B')] }, [five, six], 'y refers to 6.'),
    step(3, { main: [name('x', 'B'), name('y', 'A')] }, [five, six], 'The right side is read first. Then both names are tied again. The objects stay where they are.'),
    step(4, { main: [name('x', 'B'), name('y', 'A')] }, [five, six], 'Only the names have changed places.', out),
  ], caveat),
];
