import { int as number, step, trace, value } from '../../../rust/memory.ts';

const int = (n: string, text?: number) => number(n, text, { type: 'int' });
const p = (to?: string) => value('p', 'int*', [to ? { bytes: 8, to: { local: to }, via: 'mut' } : { bytes: 8, text: 'nullptr' }]);
const caveat = 'One square is one byte. This is an illustration: a real pointer holds a number, an address, and the picture shows an arrow instead. The compiler may keep small values in the processor.';

export const traces = [
  trace('A pointer moves', `int a = 1;
int b = 9;
int* p = &a;
*p = 5;
p = &b;
*p = 7;
std::cout << a << b;`, [
    step(1, { main: [int('a', 1)] }, [], 'a is an int with the value 1.'),
    step(2, { main: [int('a', 1), int('b', 9)] }, [], 'b is another int with the value 9.'),
    step(3, { main: [int('a', 1), int('b', 9), p('a')] }, [], '&a is the address of a. p stores it and points to a.'),
    step(4, { main: [int('a', 5), int('b', 9), p('a')] }, [], '*p follows the arrow. Writing to *p writes to a.'),
    step(5, { main: [int('a', 5), int('b', 9), p('b')] }, [], 'p = &b changes p itself. It now points to b. a keeps its value.'),
    step(6, { main: [int('a', 5), int('b', 7), p('b')] }, [], 'Now *p is b, and b becomes 7.'),
    step(7, { main: [int('a', 5), int('b', 7), p('b')] }, [], 'a is 5 and b is 7.', '57'),
  ], caveat),
  trace('nullptr', `int a = 1;
int* p = nullptr;
std::cout << (p == nullptr);
p = &a;
std::cout << (p == nullptr);`, [
    step(1, { main: [int('a', 1)] }, [], 'a is an int with the value 1.'),
    step(2, { main: [int('a', 1), p()] }, [], 'p points to nothing. nullptr is the address that no object has.'),
    step(3, { main: [int('a', 1), p()] }, [], 'You may compare p with nullptr. You may not follow it.', '1'),
    step(4, { main: [int('a', 1), p('a')] }, [], 'p now points to a.'),
    step(5, { main: [int('a', 1), p('a')] }, [], 'Now the comparison is false, and 0 is printed.', '10'),
  ], caveat),
];
