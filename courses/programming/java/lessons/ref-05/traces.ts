import { int as number, step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const int = (n: string, v: number, extra = {}) => number(n, v, { type: 'int', ...extra });
const A = (n: number) => object('A', [n], 4);
const B = (n: number) => object('B', [n], 4);
const a = name('a', 'A');
const b = name('b', 'B');
const caveat = 'One square is one byte. This is an illustration: the header of an array is not drawn, and the JVM may put the body of a method in place of the call.';

export const traces = [
  trace('Swap the references', `static void swap(int[] x, int[] y) {
    int[] t = x;
    x = y;
    y = t;
}

public static void main(String[] args) {
    int[] a = {1};
    int[] b = {2};
    swap(a, b);
    System.out.println(a[0] + " " + b[0]);
}`, [
    step(8, { main: [a] }, [A(1)], 'a leads to an array that holds 1.'),
    step(9, { main: [a, b] }, [A(1), B(2)], 'b leads to another array that holds 2.'),
    step(1, { main: [a, b], swap: [name('x', 'A', { copiedFrom: 'a' }), name('y', 'B', { copiedFrom: 'b' })] }, [A(1), B(2)], 'The call copies both references. x leads to A, y to B.'),
    step(2, { main: [a, b], swap: [name('x', 'A'), name('y', 'B'), name('t', 'A', { copiedFrom: 'x' })] }, [A(1), B(2)], 't gets a copy of the reference in x.'),
    step(3, { main: [a, b], swap: [name('x', 'B', { copiedFrom: 'y' }), name('y', 'B'), name('t', 'A')] }, [A(1), B(2)], 'x now leads to B. Only the slot x changed.'),
    step(4, { main: [a, b], swap: [name('x', 'B'), name('y', 'A', { copiedFrom: 't' }), name('t', 'A')] }, [A(1), B(2)], 'y now leads to A. The two slots in swap are swapped, and the arrays are where they were.'),
    step(11, { main: [a, b] }, [A(1), B(2)], 'swap ends and its frame is gone. a and b still lead where they did.', '1 2'),
  ], caveat),
  trace('Change what they lead to', `static void swap(int[] x, int[] y) {
    int t = x[0];
    x[0] = y[0];
    y[0] = t;
}

public static void main(String[] args) {
    int[] a = {1};
    int[] b = {2};
    swap(a, b);
    System.out.println(a[0] + " " + b[0]);
}`, [
    step(8, { main: [a] }, [A(1)], 'a leads to an array that holds 1.'),
    step(9, { main: [a, b] }, [A(1), B(2)], 'b leads to another array that holds 2.'),
    step(1, { main: [a, b], swap: [name('x', 'A', { copiedFrom: 'a' }), name('y', 'B', { copiedFrom: 'b' })] }, [A(1), B(2)], 'The call copies both references.'),
    step(2, { main: [a, b], swap: [name('x', 'A'), name('y', 'B'), int('t', 1)] }, [A(1), B(2)], 't is an int. It holds a copy of the number in A.'),
    step(3, { main: [a, b], swap: [name('x', 'A'), name('y', 'B'), int('t', 1)] }, [A(2), B(2)], 'Through x, the method writes into the array that a leads to.'),
    step(4, { main: [a, b], swap: [name('x', 'A'), name('y', 'B'), int('t', 1)] }, [A(2), B(1)], 'Through y, it writes into the array that b leads to.'),
    step(11, { main: [a, b] }, [A(2), B(1)], 'The frame is gone. The arrays stay changed.', '2 1'),
  ], caveat),
];
