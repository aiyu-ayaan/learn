import { gone, int, step, trace, SMALL } from '../../memory.ts';

const x = (id: string, text: number, copiedFrom?: string) => int('x', text, { id, copiedFrom });
const note = `${SMALL} It can also use one place again when a hidden variable is never read later.`;

export const traces = [
  trace('let x', `fn main() {
    let x = 5;
    let x = x + 1;
    {
        let x = x * 2;
        println!("{x}");
    }
    println!("{x}");
}`, [
    step(2, { main: [x('a', 5)] }, [], 'The first x holds 5.'),
    step(3, { main: [x('a', 5), x('b', 6)] }, [], 'let makes a second variable, also named x. It reads the first one, and then hides it.'),
    step(5, { main: [x('a', 5), x('b', 6), x('c', 12)] }, [], 'Inside the block, a third x hides the second.'),
    step(6, { main: [x('a', 5), x('b', 6), x('c', 12)] }, [], 'The name x means the newest one.', '12'),
    step(7, { main: [x('a', 5), x('b', 6), gone(x('c', 12))] }, [], 'The block ends, and the third x ends with it. The second x is visible again. It never changed.', '12'),
    step(8, { main: [x('a', 5), x('b', 6)] }, [], 'So this prints 6.', '12\n6'),
  ], note),
  trace('let mut x', `fn main() {
    let mut x = 5;
    x = x + 1;
    {
        x = x * 2;
        println!("{x}");
    }
    println!("{x}");
}`, [
    step(2, { main: [x('a', 5)] }, [], 'There is one x, and it may change.'),
    step(3, { main: [x('a', 6)] }, [], 'Without let, no new variable is made. The same 4 bytes now hold 6.'),
    step(5, { main: [x('a', 12)] }, [], 'The block changes the x from outside.'),
    step(6, { main: [x('a', 12)] }, [], 'It prints 12, as before.', '12'),
    step(7, { main: [x('a', 12)] }, [], 'The block ends. No variable was made inside it, so nothing ends here.', '12'),
    step(8, { main: [x('a', 12)] }, [], 'The change stays, so this prints 12 and not 6.', '12\n12'),
  ], SMALL),
];
