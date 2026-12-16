// Results from real runs with Node v26.9.0.
import { step, trace, value } from '../../../rust/memory.ts';

const box = (id: string, name: string, text: string) => value(name, '', [{ bytes: 8, text }], { id });
const caveat = 'This is a simplified illustration. A TDZ binding exists in the scope record before its line, marked uninitialized.';

export const traces = [
  trace('let after declaration', `let x = 'outer';
function test() {
  let x = 'inner';
  console.log(x);
}
test();`, [
    step(1, { main: [box('outer', 'x', "'outer'")] }, [], "x in main is initialized to 'outer'."),
    step(2, { main: [box('outer', 'x', "'outer'")], test: [box('inner', 'x', '<TDZ>')] }, [], 'Entering test creates its own x binding in the temporal dead zone (uninitialized).'),
    step(3, { main: [box('outer', 'x', "'outer'")], test: [box('inner', 'x', "'inner'")] }, [], "Line 3 initializes test's x to 'inner', ending the dead zone."),
    step(4, { main: [box('outer', 'x', "'outer'")], test: [box('inner', 'x', "'inner'")] }, [], "Reading x now succeeds and prints 'inner'.", 'inner'),
  ], caveat),
  trace('var before declaration', `var x = 'outer';
function test() {
  console.log(x);
  var x = 'inner';
}
test();`, [
    step(1, { main: [box('outer', 'x', "'outer'")] }, [], "x in main is 'outer'."),
    step(2, { main: [box('outer', 'x', "'outer'")], test: [box('inner', 'x', 'undefined')] }, [], 'Entering test hoists var x and initializes it to undefined right away.'),
    step(3, { main: [box('outer', 'x', "'outer'")], test: [box('inner', 'x', 'undefined')] }, [], 'Reading x before line 4 prints undefined, not outer.', 'undefined'),
    step(4, { main: [box('outer', 'x', "'outer'")], test: [box('inner', 'x', "'inner'")] }, [], "Line 4 assigns 'inner' to test's x.", 'undefined'),
  ], caveat),
];
