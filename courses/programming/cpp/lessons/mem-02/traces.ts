import { int as number, step, trace, value } from '../../../rust/memory.ts';

const int = (n: string, text?: number) => number(n, text, { type: 'int' });
const r = value('r', 'int&', [{ bytes: 8, to: { local: 'a' }, via: 'mut' }]);
const caveat = 'One square is one byte. This is an illustration: the compiler often needs no memory for a reference, and it may keep small values in the processor.';

export const traces = [
  trace('A reference', `int a = 1;
int b = 9;
int& r = a;
r = 5;
r = b;
b = 0;
std::cout << a << b << r;`, [
    step(1, { main: [int('a', 1)] }, [], 'a is an int with the value 1.'),
    step(2, { main: [int('a', 1), int('b', 9)] }, [], 'b is another int with the value 9.'),
    step(3, { main: [int('a', 1), int('b', 9), r] }, [], 'r is bound to a. From now on, r is another name for a. No int is copied.'),
    step(4, { main: [int('a', 5), int('b', 9), r] }, [], 'Writing to r writes to a.'),
    step(5, { main: [int('a', 9), int('b', 9), r] }, [], 'This does not make r refer to b. It copies the value of b into a, because r is a.'),
    step(6, { main: [int('a', 9), int('b', 0), r] }, [], 'b changes, and a does not follow it. The two were only equal for a moment.'),
    step(7, { main: [int('a', 9), int('b', 0), r] }, [], 'a and r show the same 9, and b shows 0.', '909'),
  ], caveat),
];
