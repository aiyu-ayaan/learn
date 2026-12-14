import { step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const caveat = 'This is a simplified illustration. A real list stores references to its numbers, and functions are objects too. Neither is drawn.';
const A = (...n: number[]) => object('A', n, 2);
const nums = name('nums', 'A');

export const traces = [
  trace('Change the object', `def add(items):
    items.append(3)

nums = [1, 2]
add(nums)
print(nums)`, [
    step(4, { main: [nums] }, [A(1, 2)], 'A list is made. nums refers to it.'),
    step(1, { main: [nums], add: [name('items', 'A', { copiedFrom: 'nums' })] }, [A(1, 2)], 'The call makes a new name, items, for the same list.'),
    step(2, { main: [nums], add: [name('items', 'A')] }, [A(1, 2, 3)], 'append changes the one list.'),
    step(5, { main: [nums] }, [A(1, 2, 3)], 'The function ends, and its name is gone. The list stays.'),
    step(6, { main: [nums] }, [A(1, 2, 3)], 'nums shows the change.', '[1, 2, 3]'),
  ], caveat),
  trace('Tie the name again', `def replace(items):
    items = [9]

nums = [1, 2]
replace(nums)
print(nums)`, [
    step(4, { main: [nums] }, [A(1, 2)], 'A list is made. nums refers to it.'),
    step(1, { main: [nums], replace: [name('items', 'A', { copiedFrom: 'nums' })] }, [A(1, 2)], 'items is a second name for the list.'),
    step(2, { main: [nums], replace: [name('items', 'B')] }, [A(1, 2), object('B', [9], 2)], 'This line ties items to a new list. nums is not affected.'),
    step(5, { main: [nums] }, [A(1, 2)], 'The function ends. Nothing refers to the new list, so it is freed.'),
    step(6, { main: [nums] }, [A(1, 2)], 'nums still refers to the old list.', '[1, 2]'),
  ], caveat),
];
