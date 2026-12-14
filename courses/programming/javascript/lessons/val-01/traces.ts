import { step, trace, value } from '../../../rust/memory.ts';

const box = (id: string, text: string) => value('x', '', [{ bytes: 4, text }], { id });
const caveat = 'This is a simplified illustration. JavaScript engines choose for themselves how many bytes a small number takes.';

export const traces = [
  trace('let', `let x = 1;
{
  let x = 2;
  console.log(x);
}
console.log(x);`, [
    step(1, { main: [box('outer', '1')] }, [], 'x holds 1.'),
    step(3, { main: [box('outer', '1')], 'block { }': [box('inner', '2')] }, [], 'A let belongs to its block. So this is a second variable with the same name.'),
    step(4, { main: [box('outer', '1')], 'block { }': [box('inner', '2')] }, [], 'Inside the block, x means the inner one.', '2'),
    step(5, { main: [box('outer', '1')] }, [], 'The block ends, and its variable is gone.', '2'),
    step(6, { main: [box('outer', '1')] }, [], 'The outer x was never touched.', '2\n1'),
  ], caveat),
  trace('var', `var x = 1;
{
  var x = 2;
  console.log(x);
}
console.log(x);`, [
    step(1, { main: [box('outer', '1')] }, [], 'x holds 1.'),
    step(3, { main: [box('outer', '2')] }, [], 'A var ignores the block. This is the same variable, and its 1 is overwritten.'),
    step(4, { main: [box('outer', '2')] }, [], 'x is 2.', '2'),
    step(6, { main: [box('outer', '2')] }, [], 'x is still 2 after the block. The 1 is lost.', '2\n2'),
  ], caveat),
];
