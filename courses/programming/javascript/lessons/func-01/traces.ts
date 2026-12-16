// Results from real runs with Node v26.9.0.
import { gone, step, trace, value } from '../../../rust/memory.ts';

const num = (n: string, text: string, extra = {}) => value(n, '', [{ bytes: 8, text }], extra);
const caveat = 'This is a simplified illustration. A frame also holds the return address so JavaScript knows which line to resume.';

export const traces = [
  trace('Call and return', `function double(n) {
  return n * 2;
}
function addOne(n) {
  return double(n) + 1;
}
console.log(addOne(3));`, [
    step(7, { main: [] }, [], 'main calls addOne(3).'),
    step(5, { main: [], addOne: [num('n', '3')] }, [], 'A frame for addOne is pushed onto the stack with n = 3. Line 5 calls double(3).'),
    step(2, { main: [], addOne: [num('n', '3')], double: [num('n', '3')] }, [], 'A frame for double is pushed on top. Its n is its own parameter.'),
    step(5, { main: [], addOne: [num('n', '3')], double: [gone(num('n', '3'))] }, [], 'double returns 6, and its frame is popped. addOne computes 6 + 1.'),
    step(7, { main: [], addOne: [gone(num('n', '3'))] }, [], 'addOne returns 7, and its frame is popped. console.log prints 7.', '7'),
  ], caveat),
  trace('Nested order', `function first() {
  console.log('a');
  second();
  console.log('b');
}
function second() {
  console.log('c');
}
first();`, [
    step(9, { main: [] }, [], 'main calls first().'),
    step(2, { main: [], first: [] }, [], 'first starts and prints a.', 'a'),
    step(3, { main: [], first: [] }, [], 'first calls second() and pauses at line 3.', 'a'),
    step(7, { main: [], first: [], second: [] }, [], 'second runs on top of first and prints c.', 'a\nc'),
    step(4, { main: [], first: [] }, [], 'second finishes and is popped. first resumes at line 4 and prints b.', 'a\nc\nb'),
    step(9, { main: [] }, [], 'first finishes and is popped. Control returns to main.', 'a\nc\nb'),
  ], caveat),
];
