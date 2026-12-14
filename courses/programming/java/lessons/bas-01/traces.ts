import { int, step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const i = (n: string, text?: number, extra = {}) => int(n, text, { type: 'int', ...extra });
const caveat = 'One square is one byte. This is an illustration: the JVM may keep small values in the processor, and an array has a header that is not drawn.';

export const traces = [
  trace('Numbers', `int x = 5;
var y = x;
y = 6;
System.out.println(x + " " + y);`, [
    step(1, { main: [i('x', 5)] }, [], 'A variable of type int. The number is stored in it.'),
    step(2, { main: [i('x', 5), i('y', 5, { copiedFrom: 'x' })] }, [], 'var lets the compiler find the type. x is an int, so y is one too. The number is copied.'),
    step(3, { main: [i('x', 5), i('y', 6)] }, [], 'Only y changes.'),
    step(4, { main: [i('x', 5), i('y', 6)] }, [], 'x still holds 5.', '5 6'),
  ], caveat),
  trace('A final array', `final int[] a = {1, 2};
a[0] = 9;
System.out.println(a[0]);`, [
    step(1, { main: [name('a', 'A', { type: 'int[]' })] }, [object('A', [1, 2], 4)], 'final fixes the reference in a. It will always lead to this array.'),
    step(2, { main: [name('a', 'A', { type: 'int[]' })] }, [object('A', [9, 2], 4)], 'The array itself is not fixed.'),
    step(3, { main: [name('a', 'A', { type: 'int[]' })] }, [object('A', [9, 2], 4)], 'Same array, other contents.', '9'),
  ], caveat),
];
