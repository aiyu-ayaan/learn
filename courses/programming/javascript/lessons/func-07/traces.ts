// Results from real runs with Node v26.9.0.
import { name, object } from '../../../names.ts';
import { step, trace } from '../../../rust/memory.ts';

const caveat = 'This is a simplified illustration. Each arrow function also holds its own function object; only the captured variable cells are shown.';

export const traces = [
  trace('var (shared i)', `const withVar = [];
for (var i = 0; i < 3; i++) {
  withVar.push(() => i);
}
console.log(withVar[0](), withVar[1](), withVar[2]());`, [
    step(2, { main: [name('i', 'cell')] }, [object('cell', ['i: 0'])], 'var creates one i cell for the whole function. Round 0 starts with i = 0.'),
    step(3, { main: [name('i', 'cell'), name('f0', 'cell')] }, [object('cell', ['i: 0'])], 'f0 captures a reference to that one i cell.'),
    step(3, { main: [name('i', 'cell'), name('f0', 'cell'), name('f1', 'cell')] }, [object('cell', ['i: 1'])], 'Round 1 updates the same cell to 1. f1 captures the same cell.'),
    step(3, { main: [name('i', 'cell'), name('f0', 'cell'), name('f1', 'cell'), name('f2', 'cell')] }, [object('cell', ['i: 2'])], 'Round 2 updates the same cell to 2. f2 captures the same cell.'),
    step(5, { main: [name('i', 'cell'), name('f0', 'cell'), name('f1', 'cell'), name('f2', 'cell')] }, [object('cell', ['i: 3'])], 'The loop ends with i = 3. Calling all three functions reads 3.', '3 3 3'),
  ], caveat),
  trace('let (fresh j)', `const withLet = [];
for (let j = 0; j < 3; j++) {
  withLet.push(() => j);
}
console.log(withLet[0](), withLet[1](), withLet[2]());`, [
    step(3, { main: [name('f0', 'c0')] }, [object('c0', ['j: 0'])], 'Round 0 creates cell c0 (j = 0). f0 captures c0.'),
    step(3, { main: [name('f0', 'c0'), name('f1', 'c1')] }, [object('c0', ['j: 0']), object('c1', ['j: 1'])], 'Round 1 creates a fresh cell c1 (j = 1). f1 captures c1.'),
    step(3, { main: [name('f0', 'c0'), name('f1', 'c1'), name('f2', 'c2')] }, [object('c0', ['j: 0']), object('c1', ['j: 1']), object('c2', ['j: 2'])], 'Round 2 creates a fresh cell c2 (j = 2). f2 captures c2.'),
    step(5, { main: [name('f0', 'c0'), name('f1', 'c1'), name('f2', 'c2')] }, [object('c0', ['j: 0']), object('c1', ['j: 1']), object('c2', ['j: 2'])], 'Calling the three functions reads c0, c1, and c2: 0, 1, 2.', '0 1 2'),
  ], caveat),
];
