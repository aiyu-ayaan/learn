import { int as number, step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const int = (n: string, v: number, extra = {}) => number(n, v, { type: 'int', ...extra });
const nums = name('nums', 'A');
const A = (...n: number[]) => object('A', n, 4);
const caveat = 'One square is one byte. This is an illustration: the header of the array is not drawn, and the JVM may put the body of a method in place of the call.';

export const traces = [
  trace('An int', `static void twice(int n) {
    n *= 2;
}

public static void main(String[] args) {
    int a = 5;
    twice(a);
    System.out.println(a);
}`, [
    step(6, { main: [int('a', 5)] }, [], 'a holds 5.'),
    step(1, { main: [int('a', 5)], twice: [int('n', 5, { copiedFrom: 'a' })] }, [], 'The call makes a frame for twice. The 5 is copied into n.'),
    step(2, { main: [int('a', 5)], twice: [int('n', 10)] }, [], 'The copy is doubled.'),
    step(7, { main: [int('a', 5)] }, [], 'The method ends. Its frame and its n are gone.'),
    step(8, { main: [int('a', 5)] }, [], 'a was never touched.', '5'),
  ], caveat),
  trace('An array', `static void twice(int[] n) {
    n[0] *= 2;
}

public static void main(String[] args) {
    int[] nums = {5, 6};
    twice(nums);
    System.out.println(nums[0]);
}`, [
    step(6, { main: [nums] }, [A(5, 6)], 'nums holds a reference to the array.'),
    step(1, { main: [nums], twice: [name('n', 'A', { copiedFrom: 'nums' })] }, [A(5, 6)], 'The reference is copied into n. There is still only one array.'),
    step(2, { main: [nums], twice: [name('n', 'A')] }, [A(10, 6)], 'The method changes the array through its copy of the reference.'),
    step(7, { main: [nums] }, [A(10, 6)], 'The method ends. The array stays changed.'),
    step(8, { main: [nums] }, [A(10, 6)], 'nums leads to the same array.', '10'),
  ], caveat),
];
