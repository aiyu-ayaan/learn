import { freed, step, trace, value } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const caveat = 'This is a simplified illustration. The loop keeps a hidden iterator with an index, drawn here as the name "index". It is not a variable of your program. Numbers are drawn inside their name, but in Python they are objects too, and a list stores references to them.';
const show = (id: string, text: string | number) => value(id, '', [{ bytes: 8, text: String(text) }]);
const nums = name('nums', 'A');
const A = (...n: number[]) => object('A', n, 2);
const B = object('B', [1, 2, 2, 3], 2);

export const traces = [
  trace('Remove while looping', `nums = [1, 2, 2, 3]
for n in nums:
    if n == 2:
        nums.remove(n)
print(nums)`, [
    step(1, { main: [nums] }, [A(1, 2, 2, 3)], 'A list of four numbers is made.'),
    step(2, { main: [nums, show('n', 1), show('index', 0)] }, [A(1, 2, 2, 3)], 'The loop reads the item at index 0. The test on line 3 is false for 1.'),
    step(2, { main: [nums, show('n', 2), show('index', 1)] }, [A(1, 2, 2, 3)], 'It reads index 1. The test on line 3 is true.'),
    step(4, { main: [nums, show('n', 2), show('index', 1)] }, [A(1, 2, 3)], 'remove deletes the first 2. The items after it move one place to the left, so the second 2 is now at index 1.'),
    step(2, { main: [nums, show('n', 3), show('index', 2)] }, [A(1, 2, 3)], 'The loop goes on to index 2, and finds 3. The second 2 moved to index 1, behind the loop, and was never looked at.'),
    step(5, { main: [nums, show('n', 3), show('index', 2)] }, [A(1, 2, 3)], 'One 2 is left in the list.', '[1, 2, 3]'),
  ], caveat),
  trace('Loop over a copy', `nums = [1, 2, 2, 3]
for n in nums.copy():
    if n == 2:
        nums.remove(n)
print(nums)`, [
    step(1, { main: [nums] }, [A(1, 2, 2, 3)], 'A list of four numbers is made.'),
    step(2, { main: [nums, show('n', 1), show('index', 0)] }, [A(1, 2, 2, 3), { ...B, copiedFrom: 'A' }], 'copy makes a second list, and the loop walks that one. It reads index 0.'),
    step(2, { main: [nums, show('n', 2), show('index', 1)] }, [A(1, 2, 2, 3), B], 'It reads index 1 of the copy. The test on line 3 is true.'),
    step(4, { main: [nums, show('n', 2), show('index', 1)] }, [A(1, 2, 3), B], 'remove changes nums. The copy stays as it was.'),
    step(2, { main: [nums, show('n', 2), show('index', 2)] }, [A(1, 2, 3), B], 'The copy still has its second 2 at index 2. The loop reads it.'),
    step(4, { main: [nums, show('n', 2), show('index', 2)] }, [A(1, 3), B], 'remove deletes the other 2.'),
    step(2, { main: [nums, show('n', 3), show('index', 3)] }, [A(1, 3), B], 'The loop reads 3 at index 3 of the copy.'),
    step(5, { main: [nums] }, [A(1, 3), freed(B)], 'The loop is over and the copy is freed. Both 2s are gone.', '[1, 3]'),
  ], caveat),
];
