import { int as number, step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const int = (n: string, v: number, extra = {}) => number(n, v, { type: 'int', ...extra });
const A = (...n: number[]) => object('A', n, 4);
const caveat = 'One square is one byte. This is an illustration: the header of an array is not drawn, and the JVM may keep small values in the processor, or put a method into its caller.';

export const traces = [
  trace('Where things live', `static int[] make(int n) {
    int[] r = new int[n];
    r[0] = n;
    return r;
}

public static void main(String[] args) {
    int x = 3;
    int[] a = make(x);
    System.out.println(a[0] + x);
}`, [
    step(8, { main: [int('x', 3)] }, [], 'main has a frame on the stack. x lives in it.'),
    step(9, { main: [int('x', 3)], make: [int('n', 3, { copiedFrom: 'x' })] }, [], 'The call adds a frame for make. The 3 is copied into its parameter n.'),
    step(2, { main: [int('x', 3)], make: [int('n', 3), name('r', 'A')] }, [A(0, 0, 0)], 'new makes an array on the heap. The slot r is in the frame and leads to it.'),
    step(3, { main: [int('x', 3)], make: [int('n', 3), name('r', 'A')] }, [A(3, 0, 0)], 'The array on the heap changes.'),
    step(9, { main: [int('x', 3), name('a', 'A', { copiedFrom: 'r' })] }, [A(3, 0, 0)], 'make returns the reference and its frame is taken away: n and r are gone. The array is on the heap, so it stays. a leads to it.'),
    step(10, { main: [int('x', 3), name('a', 'A')] }, [A(3, 0, 0)], '3 + 3. Both numbers were read from slots of the frame of main.', '6'),
  ], caveat),
  trace('Frames pile up', `static int sum(int n) {
    if (n == 0) return 0;
    return n + sum(n - 1);
}

public static void main(String[] args) {
    System.out.println(sum(2));
}`, [
    step(7, { main: [], 'sum(2)': [int('n', 2)] }, [], 'The call adds a frame with its own n.'),
    step(3, { main: [], 'sum(2)': [int('n', 2)], 'sum(1)': [int('n', 1)] }, [], 'sum calls itself. The new frame has its own n, and the old one waits.'),
    step(2, { main: [], 'sum(2)': [int('n', 2)], 'sum(1)': [int('n', 1)], 'sum(0)': [int('n', 0)] }, [], 'A third frame. n is 0, so this call can return at once.'),
    step(3, { main: [], 'sum(2)': [int('n', 2)], 'sum(1)': [int('n', 1)] }, [], 'sum(0) returned 0, and its frame is taken away. Back in sum(1): 1 + 0.'),
    step(3, { main: [], 'sum(2)': [int('n', 2)] }, [], 'sum(1) returned 1. Back in sum(2): 2 + 1.'),
    step(7, { main: [] }, [], 'sum(2) returned 3. Only main is left.', '3'),
  ], caveat),
];
