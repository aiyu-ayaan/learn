import { step, trace, value } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const caveat = 'This is a simplified illustration. The header of the array is not drawn, and functions, which are objects too, are left out.';
const A = (...n: number[]) => object('A', n, 2);
const nums = name('nums', 'A');
const num = (n: string, text: string, extra = {}) => value(n, '', [{ bytes: 8, text }], extra);

export const traces = [
  trace('Change the object', `function add(items) {
  items.push(3);
}
const nums = [1, 2];
add(nums);
console.log(nums);`, [
    step(4, { main: [nums] }, [A(1, 2)], 'The array is made. nums holds a reference to it.'),
    step(1, { main: [nums], add: [name('items', 'A', { copiedFrom: 'nums' })] }, [A(1, 2)], 'The call copies the reference into items. The array is not copied.'),
    step(2, { main: [nums], add: [name('items', 'A')] }, [A(1, 2, 3)], 'push changes the one array.'),
    step(6, { main: [nums] }, [A(1, 2, 3)], 'nums leads to the same array.', '[ 1, 2, 3 ]'),
  ], caveat),
  trace('Assign the parameter', `function replace(items) {
  items = [9];
}
const nums = [1, 2];
replace(nums);
console.log(nums);`, [
    step(4, { main: [nums] }, [A(1, 2)], 'The array is made. nums holds a reference to it.'),
    step(1, { main: [nums], replace: [name('items', 'A', { copiedFrom: 'nums' })] }, [A(1, 2)], 'items holds a copy of the reference.'),
    step(2, { main: [nums], replace: [name('items', 'B')] }, [A(1, 2), object('B', [9], 2)], 'A new array, and a new reference in items. nums still holds the old one.'),
    step(6, { main: [nums] }, [A(1, 2)], 'Nothing has changed outside.', '[ 1, 2 ]'),
  ], caveat),
  trace('A number', `function raise(n) {
  n = n + 1;
}
let price = 5;
raise(price);
console.log(price);`, [
    step(4, { main: [num('price', '5')] }, [], 'price holds the number itself.'),
    step(1, { main: [num('price', '5')], raise: [num('n', '5', { copiedFrom: 'price' })] }, [], 'The number is copied into n.'),
    step(2, { main: [num('price', '5')], raise: [num('n', '6')] }, [], 'Only n changes.'),
    step(6, { main: [num('price', '5')] }, [], 'n is gone, and price is still 5.', '5'),
  ], caveat),
];
