import { step, trace, value } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const num = (n: string, text: string, extra = {}) => value(n, '', [{ bytes: 8, text }], extra);
const caveat = 'This is a simplified illustration. Engines store small numbers in fewer bytes, and an object has a header that is not drawn.';

export const traces = [
  trace('A number', `let a = 5;
let b = a;
b = 6;
console.log(a, b);`, [
    step(1, { main: [num('a', '5')] }, [], 'a holds the number itself.'),
    step(2, { main: [num('a', '5'), num('b', '5', { copiedFrom: 'a' })] }, [], 'The number is copied. Now there are two.'),
    step(3, { main: [num('a', '5'), num('b', '6')] }, [], 'Only b changes.'),
    step(4, { main: [num('a', '5'), num('b', '6')] }, [], 'a still holds 5.', '5 6'),
  ], caveat),
  trace('An object', `let a = { n: 5 };
let b = a;
b.n = 6;
console.log(a.n, b.n);`, [
    step(1, { main: [name('a', 'A')] }, [object('A', ['n: 5'], 4)], 'The object is made on the heap. a holds a reference to it.'),
    step(2, { main: [name('a', 'A'), name('b', 'A', { copiedFrom: 'a' })] }, [object('A', ['n: 5'], 4)], 'The reference is copied. There is still one object.'),
    step(3, { main: [name('a', 'A'), name('b', 'A')] }, [object('A', ['n: 6'], 4)], 'The change goes through b to the one object.'),
    step(4, { main: [name('a', 'A'), name('b', 'A')] }, [object('A', ['n: 6'], 4)], 'a leads to the same object, so it shows the change too.', '6 6'),
  ], caveat),
];
