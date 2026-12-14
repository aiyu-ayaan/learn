import { int as number, step, trace } from '../../../rust/memory.ts';

const int = (name: string, text?: number) => number(name, text, { type: 'int' });

const caveat = 'One square is one byte. This is an illustration: the compiler may keep small values in the processor instead of the stack.';

export const traces = [
  trace('With and without a value', `int a = 5;
int b;
b = a + 1;
std::cout << a << ' ' << b;`, [
    step(1, { main: [int('a', 5)] }, [], 'Four bytes are reserved for a, and 5 is stored in them.'),
    step(2, { main: [int('a', 5), int('b')] }, [], 'Four bytes are reserved for b. Nothing is stored. Reading b now would be a mistake.'),
    step(3, { main: [int('a', 5), int('b', 6)] }, [], 'Now b has a value, and may be read.'),
    step(4, { main: [int('a', 5), int('b', 6)] }, [], 'Both can be printed.', '5 6'),
  ], caveat),
  trace('A value that is cut', `int a = 3.9;
int b{};
std::cout << a << ' ' << b;`, [
    step(1, { main: [int('a', 3)] }, [], 'An int has no room for .9. With =, C++ cuts it off and goes on.'),
    step(2, { main: [int('a', 3), int('b', 0)] }, [], 'Empty braces store zero.'),
    step(3, { main: [int('a', 3), int('b', 0)] }, [], 'The .9 is gone, and nobody was told.', '3 0'),
  ], caveat),
];
