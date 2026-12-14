import { int, step, trace, SMALL } from '../../memory.ts';

const n = (v: number) => int('n', v);
const at = (row: number, seat?: number) => (seat === undefined ? [int('row', row)] : [int('row', row), int('seat', seat)]);

export const traces = [
  trace('break n', `fn main() {
    let mut n = 1;
    let first = loop {
        n = n * 3;
        if n > 5 {
            break n;
        }
    };
    println!("{first}");
}`, [
    step(2, { main: [n(1)] }, [], 'n starts at 1.'),
    step(4, { main: [n(3)] }, [], 'First round: n becomes 3.'),
    step(5, { main: [n(3)] }, [], '3 is not greater than 5, so the block is skipped. The end of the loop goes back to its start.'),
    step(4, { main: [n(9)] }, [], 'Second round: n becomes 9.'),
    step(5, { main: [n(9)] }, [], '9 is greater than 5.'),
    step(6, { main: [n(9)] }, [], 'break ends the loop and hands out the value of n.'),
    step(3, { main: [n(9), int('first', 9, { copiedFrom: 'n' })] }, [], 'The whole loop has become 9, and first stores it.'),
    step(9, { main: [n(9), int('first', 9)] }, [], 'The program goes on after the loop.', '9'),
  ], SMALL),
  trace("break 'rows", `fn main() {
    let mut row = 0;
    'rows: loop {
        row += 1;
        let mut seat = 0;
        while seat < 2 {
            seat += 1;
            if row * seat == 2 {
                break 'rows;
            }
        }
    }
    println!("{row}");
}`, [
    step(2, { main: at(0) }, [], 'row starts at 0.'),
    step(4, { main: at(1) }, [], 'The outer loop has a label: rows. Its first round makes row 1.'),
    step(7, { main: at(1, 1) }, [], 'The inner loop starts. seat is 1, and 1 x 1 is not 2.'),
    step(7, { main: at(1, 2) }, [], 'The inner loop goes round again. seat is 2.'),
    step(8, { main: at(1, 2) }, [], '1 x 2 is 2.'),
    step(9, { main: at(1, 2) }, [], 'A plain break would end only the inner loop. With the label, it ends the outer one too.'),
    step(13, { main: at(1) }, [], 'Both loops are over, and seat has ended with the outer block. row is still 1.', '1'),
  ], SMALL),
];
