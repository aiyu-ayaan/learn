import { int as number, step, trace, value } from '../../../rust/memory.ts';

const int = (n: string, text?: number, extra = {}) => number(n, text, { type: 'int', ...extra });
const v = (a: number, b: number) => value('v', 'int[2]', [{ name: '0', bytes: 4, text: `${a}` }, { name: '1', bytes: 4, text: `${b}` }]);
const refTo = value('n', 'int&', [{ bytes: 8, to: { local: 'v' }, via: 'mut' }]);
const caveat = 'One square is one byte. This is an illustration: the compiler may keep small values in the processor, and it often needs no memory for a reference.';

export const traces = [
  trace('A copy', `int v[2]{1, 2};
for (int n : v) {
    n = 0;
}
std::cout << v[0] << v[1];`, [
    step(1, { main: [v(1, 2)] }, [], 'An array of two numbers.'),
    step(2, { main: [v(1, 2), int('n', 1)] }, [], 'The first item is copied into n.'),
    step(3, { main: [v(1, 2), int('n', 0)] }, [], 'Only the copy changes.'),
    step(2, { main: [v(1, 2), int('n', 2)] }, [], 'The next round has a new n with the second item.'),
    step(3, { main: [v(1, 2), int('n', 0)] }, [], 'Again only the copy changes.'),
    step(5, { main: [v(1, 2)] }, [], 'The array is as before.', '12'),
  ], caveat),
  trace('A reference', `int v[2]{1, 2};
for (int& n : v) {
    n = 0;
}
std::cout << v[0] << v[1];`, [
    step(1, { main: [v(1, 2)] }, [], 'An array of two numbers.'),
    step(2, { main: [v(1, 2), refTo] }, [], 'n is another name for the first item. Nothing is copied.'),
    step(3, { main: [v(0, 2), refTo] }, [], 'The 0 goes into the array.'),
    step(2, { main: [v(0, 2), refTo] }, [], 'In the next round, n is another name for the second item.'),
    step(3, { main: [v(0, 0), refTo] }, [], 'The second 0 goes into the array too.'),
    step(5, { main: [v(0, 0)] }, [], 'Both items have changed.', '00'),
  ], caveat),
];
