import { int as number, step, trace, value } from '../../../rust/memory.ts';

const int = (n: string, text?: number, extra = {}) => number(n, text, { type: 'int', ...extra });
const caveat = 'One square is one byte. This is an illustration: the compiler may pass small values in the processor, and it often needs no memory for a reference.';
const source = (parameter: string) => `#include <iostream>
void bump(${parameter} n) {
    n = n + 1;
}
int main() {
    int x = 1;
    bump(x);
    std::cout << x;
}`;
const alias = value('n', 'int&', [{ bytes: 8, to: { local: 'x' }, via: 'mut' }]);

export const traces = [
  trace('By value', source('int'), [
    step(6, { main: [int('x', 1)] }, [], 'x is an int with the value 1.'),
    step(2, { main: [int('x', 1)], bump: [int('n', 1, { copiedFrom: 'x' })] }, [], 'bump is called. n is a new int, a copy of x.'),
    step(3, { main: [int('x', 1)], bump: [int('n', 2)] }, [], 'bump changes its own copy.'),
    step(8, { main: [int('x', 1)] }, [], 'bump has returned, and n is gone. x was never touched.', '1'),
  ], caveat),
  trace('By reference', source('int&'), [
    step(6, { main: [int('x', 1)] }, [], 'x is an int with the value 1.'),
    step(2, { main: [int('x', 1)], bump: [alias] }, [], 'bump is called. n is bound to x: another name, and no copy.'),
    step(3, { main: [int('x', 2)], bump: [alias] }, [], 'bump changes x itself.'),
    step(8, { main: [int('x', 2)] }, [], 'bump has returned. The change stays.', '2'),
  ], caveat),
];
