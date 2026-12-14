import { int, step, trace, SMALL } from '../../memory.ts';

const program = (start: number) => `fn main() {
    let mut count = ${start};
    while count > 0 {
        println!("{count}");
        count -= 1;
    }
    println!("go");
}`;
const c = (n: number) => ({ main: [int('count', n)] });

export const traces = [
  trace('count = 2', program(2), [
    step(2, c(2), [], 'count starts at 2.'),
    step(3, c(2), [], 'The condition is checked before the first round. 2 is greater than 0, so the block runs.'),
    step(4, c(2), [], 'The value is printed.', '2'),
    step(5, c(1), [], 'count goes down by 1. Without this line, the loop would never end.', '2'),
    step(3, c(1), [], 'Back to the condition. 1 is greater than 0.', '2'),
    step(4, c(1), [], 'The value is printed.', '2\n1'),
    step(5, c(0), [], 'count is 0 now. The loop does not stop here: the condition is checked only at the top.', '2\n1'),
    step(3, c(0), [], '0 is not greater than 0. The loop is over.', '2\n1'),
    step(7, c(0), [], 'The program goes on after the block.', '2\n1\ngo'),
  ], SMALL),
  trace('count = 0', program(0), [
    step(2, c(0), [], 'count starts at 0.'),
    step(3, c(0), [], 'The condition is false the first time. The block does not run at all.'),
    step(7, c(0), [], 'The program goes on after the block.', 'go'),
  ], SMALL),
];
