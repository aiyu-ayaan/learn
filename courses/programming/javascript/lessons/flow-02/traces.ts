import { gone, step, trace, value } from '../../../rust/memory.ts';

const num = (n: string, text: string, extra = {}) => value(n, '', [{ bytes: 8, text }], extra);
const caveat = 'This is a simplified illustration. Engines store small numbers in fewer bytes, and a loop with let keeps a fresh i for each round, which is not drawn.';

export const traces = [
  trace('A counter', `let sum = 0;
for (let i = 1; i <= 3; i++) {
  sum += i;
}
console.log(sum);`, [
    step(1, { main: [num('sum', '0')] }, [], 'sum starts at 0.'),
    step(2, { main: [num('sum', '0'), num('i', '1')] }, [], 'The loop makes i with 1. The test 1 <= 3 is true, so the body runs.'),
    step(3, { main: [num('sum', '1'), num('i', '1')] }, [], 'sum becomes 0 + 1.'),
    step(2, { main: [num('sum', '1'), num('i', '2')] }, [], 'i++ makes i 2. The test 2 <= 3 is true.'),
    step(3, { main: [num('sum', '3'), num('i', '2')] }, [], 'sum becomes 1 + 2.'),
    step(2, { main: [num('sum', '3'), num('i', '3')] }, [], 'i++ makes i 3. The test 3 <= 3 is still true.'),
    step(3, { main: [num('sum', '6'), num('i', '3')] }, [], 'sum becomes 3 + 3.'),
    step(2, { main: [num('sum', '6'), gone(num('i', '4'))] }, [], 'i++ makes i 4. The test 4 <= 3 is false: the loop ends, and i is gone.'),
    step(5, { main: [num('sum', '6')] }, [], 'Only sum is left.', '6'),
  ], caveat),
  trace('continue and break', `let sum = 0;
for (let i = 1; i <= 5; i++) {
  if (i === 2) continue;
  if (i === 4) break;
  sum += i;
}
console.log(sum);`, [
    step(1, { main: [num('sum', '0')] }, [], 'sum starts at 0.'),
    step(2, { main: [num('sum', '0'), num('i', '1')] }, [], 'The loop makes i with 1. Both tests in the body are false.'),
    step(5, { main: [num('sum', '1'), num('i', '1')] }, [], 'sum becomes 0 + 1.'),
    step(3, { main: [num('sum', '1'), num('i', '2')] }, [], 'i is 2, so continue runs: the rest of this round is skipped.'),
    step(2, { main: [num('sum', '1'), num('i', '3')] }, [], 'continue goes to i++. Now i is 3.'),
    step(5, { main: [num('sum', '4'), num('i', '3')] }, [], 'sum becomes 1 + 3.'),
    step(4, { main: [num('sum', '4'), num('i', '4')] }, [], 'i is 4, so break runs: the loop ends now, although 4 <= 5.'),
    step(7, { main: [num('sum', '4')] }, [], 'i is gone. sum never got the 2 or the 4.', '4'),
  ], caveat),
];
