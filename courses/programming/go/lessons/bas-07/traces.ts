import { step, trace, value } from '../../../rust/memory.ts';

const int = (n: string, text: string, extra = {}) => value(n, 'int', [{ bytes: 8, text }], extra);
const nums = value('nums', '[2]int', [{ name: '0', bytes: 8, text: '10' }, { name: '1', bytes: 8, text: '20' }]);
const caveat = 'One square is one byte, on a 64-bit computer. This is an illustration: the compiler may keep small values in the processor.';

export const traces = [
  trace('A counter', `sum := 0
for i := 1; i <= 2; i++ {
	sum += i
}
fmt.Println(sum)`, [
    step(1, { main: [int('sum', '0')] }, [], 'sum starts at 0.'),
    step(2, { main: [int('sum', '0'), int('i', '1')] }, [], 'The first part runs once: i is 1. The condition i <= 2 is true.'),
    step(3, { main: [int('sum', '1'), int('i', '1')] }, [], 'The body adds 1.'),
    step(2, { main: [int('sum', '1'), int('i', '2')] }, [], 'i++ runs, then the condition is tested again. 2 <= 2 is true.'),
    step(3, { main: [int('sum', '3'), int('i', '2')] }, [], 'The body adds 2.'),
    step(2, { main: [int('sum', '3')] }, [], 'i would be 3, and 3 <= 2 is false. The loop ends, and i is gone.'),
    step(5, { main: [int('sum', '3')] }, [], 'sum is still there, because it was made outside.', '3'),
  ], caveat),
  trace('range copies', `nums := [2]int{10, 20}
for _, n := range nums {
	n = 0
	_ = n
}
fmt.Println(nums)`, [
    step(1, { main: [nums] }, [], 'An array of two numbers.'),
    step(2, { main: [nums, int('n', '10')] }, [], 'range copies the first item into n.'),
    step(3, { main: [nums, int('n', '0')] }, [], 'Only the copy changes.'),
    step(2, { main: [nums, int('n', '20')] }, [], 'The next round gets a new n with the second item.'),
    step(3, { main: [nums, int('n', '0')] }, [], 'Again only the copy changes.'),
    step(6, { main: [nums] }, [], 'The array is as before. To change it, write nums[i] = 0.', '[10 20]'),
  ], caveat),
];
