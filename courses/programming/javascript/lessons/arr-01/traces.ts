// Results from real runs with Node v26.9.0.
import { step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const caveat = 'This is a simplified illustration. Engines store array length and spare slots in an internal header that is not drawn.';

export const traces = [
  trace('Holes', `const a = ['a', 'b'];
a[4] = 'e';
console.log(a.length, a[2]);`, [
    step(1, { main: [name('a', 'A')] }, [object('A', ["'a'", "'b'"], 2)], 'The array starts with two strings, at index 0 and index 1.'),
    step(2, { main: [name('a', 'A')] }, [object('A', ["'a'", "'b'", '<empty>', '<empty>', "'e'"], 2)], 'Writing at index 4 sets length to 5 and leaves indexes 2 and 3 empty.'),
    step(3, { main: [name('a', 'A')] }, [object('A', ["'a'", "'b'", '<empty>', '<empty>', "'e'"], 2)], 'Reading an empty slot gives undefined, while length counts up to index 4.', '5 undefined'),
  ], caveat),
  trace('Reference', `const a = ['a', 'b'];
const b = a;
b[0] = 'z';
console.log(a);`, [
    step(1, { main: [name('a', 'A')] }, [object('A', ["'a'", "'b'"], 2)], 'a holds a reference to the array on the heap.'),
    step(2, { main: [name('a', 'A'), name('b', 'A')] }, [object('A', ["'a'", "'b'"], 2)], 'b = a copies the reference. Both names lead to the same array.'),
    step(3, { main: [name('a', 'A'), name('b', 'A')] }, [object('A', ["'z'", "'b'"], 2)], 'Changing b[0] writes into that one shared array.'),
    step(4, { main: [name('a', 'A'), name('b', 'A')] }, [object('A', ["'z'", "'b'"], 2)], 'a sees the change because there was only one array.', "[ 'z', 'b' ]"),
  ], caveat),
];
