import { gone, int, step, trace, value, SMALL } from '../../memory.ts';

const array = (name: string, list: number[]) => value(name, `[i32; ${list.length}]`, list.map((n) => ({ bytes: 4, text: String(n) })));
const [before, after] = [array('days', [31, 28, 31]), array('days', [31, 29, 31])];
const month = int('month', 1, { type: 'usize', fields: [{ bytes: 8, text: '1' }] });
const february = int('february', 29);
const seats = array('seats', [0, 0, 0, 0]);
const taken = array('seats', [0, 0, 1, 0]);

export const traces = [
  trace('[31, 28, 31]', `fn main() {
    let mut days = [31, 28, 31];
    let month = 1;
    days[month] = 29;
    let february = days[month];
    println!("{february} {}", days.len());
}`, [
    step(2, { main: [before] }, [], 'Three numbers stand side by side, 4 bytes each. The array is one value of 12 bytes, drawn in rows of 8.'),
    step(3, { main: [before, month] }, [], 'month is an index: a position, counted from 0. Its type is usize.'),
    step(4, { main: [after, month] }, [], 'Rust checks that 1 is less than 3. Then it skips 1 x 4 bytes and stores 29 there.'),
    step(5, { main: [after, month, { ...february, copiedFrom: 'days' }] }, [], 'The same check, then the number is copied out.'),
    step(6, { main: [after, month, february] }, [], 'len gives the number of elements, not of bytes.', '29 3'),
    step(7, { main: [gone(after), gone(month), gone(february)] }, [], 'main ends. The array is on the stack, so there is nothing else to free.', '29 3'),
  ], SMALL),
  trace('[0; 4]', `fn main() {
    let mut seats = [0; 4];
    seats[2] = 1;
    println!("{seats:?}");
}`, [
    step(2, { main: [seats] }, [], '[0; 4] means: the value 0, four times.'),
    step(3, { main: [taken] }, [], 'Index 2 is the third element. The others stay as they were.'),
    step(4, { main: [taken] }, [], 'An array is printed with {:?}.', '[0, 0, 1, 0]'),
    step(5, { main: [gone(taken)] }, [], 'main ends, and the array with it.', '[0, 0, 1, 0]'),
  ], SMALL),
];
