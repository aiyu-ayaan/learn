import { int as number, step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const int = (n: string, v: number, extra = {}) => number(n, v, { type: 'int', ...extra });
const nums = name('nums', 'A');
const A = (...n: number[]) => object('A', n, 4);
const caveat = 'One square is one byte. This is an illustration: the header of the array is not drawn, and the JVM often keeps small values in the processor.';

export const traces = [
  trace('The item', `int[] nums = {1, 2};
for (int n : nums) {
    n = 0;
}
System.out.println(nums[0] + " " + nums[1]);`, [
    step(1, { main: [nums] }, [A(1, 2)], 'An array with two numbers.'),
    step(2, { main: [nums, int('n', 1)] }, [A(1, 2)], 'The first item is copied into n.'),
    step(3, { main: [nums, int('n', 0)] }, [A(1, 2)], 'Only the copy changes.'),
    step(2, { main: [nums, int('n', 2)] }, [A(1, 2)], 'The next round has a new n with the second item.'),
    step(3, { main: [nums, int('n', 0)] }, [A(1, 2)], 'Again only the copy changes.'),
    step(5, { main: [nums] }, [A(1, 2)], 'The array is as before.', '1 2'),
  ], caveat),
  trace('The index', `int[] nums = {1, 2};
for (int i = 0; i < nums.length; i++) {
    nums[i] = 0;
}
System.out.println(nums[0] + " " + nums[1]);`, [
    step(1, { main: [nums] }, [A(1, 2)], 'An array with two numbers.'),
    step(2, { main: [nums, int('i', 0)] }, [A(1, 2)], 'i is the place of an item, not the item. 0 < 2 is true.'),
    step(3, { main: [nums, int('i', 0)] }, [A(0, 2)], 'The 0 goes into the array at place 0.'),
    step(2, { main: [nums, int('i', 1)] }, [A(0, 2)], 'i++ runs, and 1 < 2 is true.'),
    step(3, { main: [nums, int('i', 1)] }, [A(0, 0)], 'The 0 goes to place 1.'),
    step(5, { main: [nums] }, [A(0, 0)], 'i would be 2, so the loop has ended, and i is gone.', '0 0'),
  ], caveat),
];
