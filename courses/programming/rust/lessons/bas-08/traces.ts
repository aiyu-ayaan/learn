import { gone, int, step, trace, value, SMALL } from '../../memory.ts';

const pair = (name: string, a: number, b: number, copiedFrom?: string) =>
  value(name, '(i32, i32)', [{ name: '.0', bytes: 4, text: String(a) }, { name: '.1', bytes: 4, text: String(b) }], { copiedFrom });
const point = pair('point', 3, 7);
const [a, b] = [int('a', 9), int('b', 4)];
const result = pair('result', 4, 9);
const [low, high] = [int('low', 4), int('high', 9)];
const caveat = `${SMALL} It may also store the parts of a tuple in another order.`;

export const traces = [
  trace('let (x, y) = point', `fn main() {
    let point = (3, 7);
    println!("{}", point.1);
    let (x, y) = point;
    println!("{x} {y}");
}`, [
    step(2, { main: [point] }, [], 'point is one variable with two parts, side by side. The parts have numbers, from 0.'),
    step(3, { main: [point] }, [], 'point.1 is the second part.', '7'),
    step(4, { main: [point, int('x', 3, { copiedFrom: 'point' }), int('y', 7, { copiedFrom: 'point' })] }, [], 'The pattern on the left has the same shape. Each name gets a copy of the part at its position.', '7'),
    step(5, { main: [point, int('x', 3), int('y', 7)] }, [], 'x and y are ordinary variables now.', '7\n3 7'),
    step(6, { main: [gone(point), gone(int('x', 3)), gone(int('y', 7))] }, [], 'main ends, and all three variables with it.', '7\n3 7'),
  ], caveat),
  trace('return (b, a)', `fn sorted(a: i32, b: i32) -> (i32, i32) {
    if a < b { (a, b) } else { (b, a) }
}

fn main() {
    let result = sorted(9, 4);
    let (low, high) = result;
    println!("{low} {high}");
}`, [
    step(1, { main: [], sorted: [a, b] }, [], 'sorted gets a frame with its two parameters.'),
    step(2, { main: [], sorted: [a, b] }, [], '9 is not less than 4, so the second tuple is made: b first, then a.'),
    step(6, { main: [result] }, [], 'The function hands back one value, and that value has two parts.'),
    step(7, { main: [result, { ...low, copiedFrom: 'result' }, { ...high, copiedFrom: 'result' }] }, [], 'The pattern takes the tuple apart.'),
    step(8, { main: [result, low, high] }, [], 'Both results have a good name.', '4 9'),
  ], caveat),
];
