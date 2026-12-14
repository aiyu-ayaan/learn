import { gone, int, step, trace, SMALL } from '../../memory.ts';

export const traces = [
  trace('let mut', `fn main() {
    let mut score = 10;
    println!("{score}");
    score = 15;
    println!("{score}");
}`, [
    step(2, { main: [int('score', 10)] }, [], 'score gets 4 bytes on the stack, and 10 is stored in them.'),
    step(3, { main: [int('score', 10)] }, [], 'The value is read and printed.', '10'),
    step(4, { main: [int('score', 15)] }, [], 'The same 4 bytes now hold 15. The old value is gone, and no new variable was made.', '10'),
    step(5, { main: [int('score', 15)] }, [], 'The same name gives another value than before.', '10\n15'),
    step(6, { main: [gone(int('score', 15))] }, [], 'main ends, and score with it.', '10\n15'),
  ], SMALL),
  trace('let, value later', `fn main() {
    let score;
    println!("start");
    score = 10;
    println!("{score}");
}`, [
    step(2, { main: [int('score')] }, [], 'score has a name and a place, but no value yet. The compiler does not let you read it.'),
    step(3, { main: [int('score')] }, [], 'This line does not touch score.', 'start'),
    step(4, { main: [int('score', 10)] }, [], 'The first value is stored. This is allowed without mut, because nothing is replaced.', 'start'),
    step(5, { main: [int('score', 10)] }, [], 'Now score can be read. A second assignment would be refused.', 'start\n10'),
    step(6, { main: [gone(int('score', 10))] }, [], 'main ends, and score with it.', 'start\n10'),
  ], SMALL),
];
