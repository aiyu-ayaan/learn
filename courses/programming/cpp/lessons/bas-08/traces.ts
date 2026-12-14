import { int as number, step, trace, value } from '../../../rust/memory.ts';

const int = (n: string, text?: number, extra = {}) => number(n, text, { type: 'int', ...extra });
const caveat = 'One square is one byte. This is an illustration: the compiler may pass small values in the processor, or put the body of a function in place of the call.';
const source = (type: string) => `void twice(${type} n) {
    n *= 2;
}

int main() {
    int a = 5;
    twice(a);
    std::cout << a;
}`;

export const traces = [
  trace('int n', source('int'), [
    step(6, { main: [int('a', 5)] }, [], 'a holds 5.'),
    step(1, { main: [int('a', 5)], twice: [int('n', 5, { copiedFrom: 'a' })] }, [], 'The call makes a frame for twice. n is a new variable with a copy of the 5.'),
    step(2, { main: [int('a', 5)], twice: [int('n', 10)] }, [], 'The copy is doubled.'),
    step(7, { main: [int('a', 5)] }, [], 'The function ends. Its frame and its n are gone.'),
    step(8, { main: [int('a', 5)] }, [], 'a was never touched.', '5'),
  ], caveat),
  trace('int& n', source('int&'), [
    step(6, { main: [int('a', 5)] }, [], 'a holds 5.'),
    step(1, { main: [int('a', 5)], twice: [value('n', 'int&', [{ bytes: 8, to: { local: 'a' }, via: 'mut' }])] }, [], 'n is another name for a. No number is copied.'),
    step(2, { main: [int('a', 10)], twice: [value('n', 'int&', [{ bytes: 8, to: { local: 'a' }, via: 'mut' }])] }, [], 'a itself is doubled.'),
    step(7, { main: [int('a', 10)] }, [], 'The function ends. The change stays.'),
    step(8, { main: [int('a', 10)] }, [], 'a is 10 now.', '10'),
  ], caveat),
];
