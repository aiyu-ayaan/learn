import { int as number, step, trace } from '../../../rust/memory.ts';

const int = (n: string, v?: number, extra = {}) => number(n, v, { type: 'int', ...extra });
const stat = (v: number) => int('n', v, { id: 'static-n' });
const auto = (v: number) => int('n', v, { id: 'auto-n' });
const caveat = 'One square is one byte. This is an illustration: the compiler may keep small values in the processor. Static variables have a place of their own, outside all frames.';
const source = (word: string) => `int count() {
    ${word}int n = 0;
    n++;
    return n;
}

int main() {
    std::cout << count();
    std::cout << count();
}`;

export const traces = [
  trace('int n', source(''), [
    step(8, { main: [] }, [], 'main calls count for the first time.'),
    step(2, { main: [], count: [auto(0)] }, [], 'n is made in the frame of this call.'),
    step(3, { main: [], count: [auto(1)] }, [], 'It grows to 1.'),
    step(8, { main: [] }, [], 'The function ends, and n ends with it.', '1'),
    step(2, { main: [], count: [auto(0)] }, [], 'The second call makes a new n, and it starts at 0 again.', '1'),
    step(3, { main: [], count: [auto(1)] }, [], 'It grows to 1 again.', '1'),
    step(9, { main: [] }, [], 'The function remembers nothing.', '11'),
  ], caveat),
  trace('static int n', source('static '), [
    step(8, { static: [stat(0)], main: [] }, [], 'n lives outside the frames.'),
    step(2, { static: [stat(0)], main: [], count: [] }, [], 'The frame of count is empty. The 0 is stored only once in the whole program.'),
    step(3, { static: [stat(1)], main: [], count: [] }, [], 'It grows to 1.'),
    step(8, { static: [stat(1)], main: [] }, [], 'The function ends. n stays.', '1'),
    step(2, { static: [stat(1)], main: [], count: [] }, [], 'The second call skips the first value, because n has one already.', '1'),
    step(3, { static: [stat(2)], main: [], count: [] }, [], 'It grows to 2.', '1'),
    step(9, { static: [stat(2)], main: [] }, [], 'The function has counted its calls.', '12'),
  ], caveat),
];
