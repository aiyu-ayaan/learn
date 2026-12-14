import { int, step, trace, value, SMALL } from '../../memory.ts';

const n = (v: number, copiedFrom?: string) => int('n', v, { copiedFrom });
const list = value('list', '[i32; 2]', [{ bytes: 4, text: '10' }, { bytes: 4, text: '20' }]);
const sum = (v: number) => int('sum', v);
const caveat = `${SMALL} The loop also keeps its own note of where it is, and that is not drawn.`;

export const traces = [
  trace('1..3', `fn main() {
    for n in 1..3 {
        println!("{n}");
    }
    println!("done");
}`, [
    step(2, { main: [n(1)] }, [], 'The range starts at 1. The first round gets an n with that value.'),
    step(3, { main: [n(1)] }, [], 'The block runs.', '1'),
    step(2, { main: [n(2)] }, [], 'The next number is 2. This is a new n, for this round only.', '1'),
    step(3, { main: [n(2)] }, [], 'The block runs again.', '1\n2'),
    step(5, { main: [] }, [], 'The next number would be 3, and 1..3 stops before 3. The loop is over, and n is gone.', '1\n2\ndone'),
  ], caveat),
  trace('1..=3', `fn main() {
    for n in 1..=3 {
        println!("{n}");
    }
    println!("done");
}`, [
    step(2, { main: [n(1)] }, [], 'The range starts at 1.'),
    step(3, { main: [n(1)] }, [], 'The block runs.', '1'),
    step(2, { main: [n(2)] }, [], 'The second round.', '1'),
    step(3, { main: [n(2)] }, [], 'The block runs again.', '1\n2'),
    step(2, { main: [n(3)] }, [], 'With the sign =, the last number belongs to the range. So there is a third round.', '1\n2'),
    step(3, { main: [n(3)] }, [], 'The block runs a third time.', '1\n2\n3'),
    step(5, { main: [] }, [], 'The range has no more numbers.', '1\n2\n3\ndone'),
  ], caveat),
  trace('list', `fn main() {
    let list = [10, 20];
    let mut sum = 0;
    for n in list {
        sum += n;
    }
    println!("{sum}");
}`, [
    step(3, { main: [list, sum(0)] }, [], 'An array, and a variable for the total.'),
    step(4, { main: [list, sum(0), n(10, 'list')] }, [], 'The first element is copied into n. You need no index.'),
    step(5, { main: [list, sum(10), n(10)] }, [], '0 + 10 is 10.'),
    step(4, { main: [list, sum(10), n(20)] }, [], 'The second element.'),
    step(5, { main: [list, sum(30), n(20)] }, [], '10 + 20 is 30.'),
    step(7, { main: [list, sum(30)] }, [], 'There are no more elements, so the loop is over. It could not go too far.', '30'),
  ], caveat),
];
