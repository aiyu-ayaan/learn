import { int, step, trace, SMALL } from '../../memory.ts';

const p = (frame: string, name: string, text: number, copiedFrom?: string) => int(name, text, { id: `${frame}.${name}`, copiedFrom });
const [tea, cups] = [p('main', 'tea', 3), p('main', 'cups', 4)];
const bill = p('main', 'bill', 12);
const answer = p('main', 'answer', 13);

export const traces = [
  trace('total(tea, cups)', `fn total(price: i32, count: i32) -> i32 {
    price * count
}

fn main() {
    let tea = 3;
    let cups = 4;
    let bill = total(tea, cups);
    println!("{bill}");
}`, [
    step(7, { main: [tea, cups] }, [], 'main has two variables.'),
    step(1, { main: [tea, cups], total: [p('total', 'price', 3, 'main.tea'), p('total', 'count', 4, 'main.cups')] }, [], 'The call copies the values in order: the first argument goes to the first parameter. The names do not matter.'),
    step(2, { main: [tea, cups], total: [p('total', 'price', 3), p('total', 'count', 4)] }, [], 'The last line has no semicolon, so its value, 12, is what the function returns.'),
    step(8, { main: [tea, cups, bill] }, [], 'The call is replaced by 12, and bill stores it. The frame of total is gone.'),
    step(9, { main: [tea, cups, bill] }, [], 'main prints it.', '12'),
  ], SMALL),
  trace('add(double(5), 3)', `fn double(n: i32) -> i32 {
    n * 2
}
fn add(a: i32, b: i32) -> i32 {
    a + b
}

fn main() {
    let answer = add(double(5), 3);
    println!("{answer}");
}`, [
    step(9, { main: [] }, [], 'add needs two values before it can start. The first one is another call.'),
    step(1, { main: [], double: [p('double', 'n', 5)] }, [], 'So double runs first. n is 5.'),
    step(2, { main: [], double: [p('double', 'n', 5)] }, [], 'It returns 10.'),
    step(4, { main: [], add: [p('add', 'a', 10), p('add', 'b', 3)] }, [], 'Now add can start. The result of double went straight into a.'),
    step(5, { main: [], add: [p('add', 'a', 10), p('add', 'b', 3)] }, [], 'It returns 13.'),
    step(9, { main: [answer] }, [], 'The whole expression has become 13.'),
    step(10, { main: [answer] }, [], 'main prints it.', '13'),
  ], SMALL),
];
