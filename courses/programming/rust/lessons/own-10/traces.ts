import { freed, gone, letters, ref, step, string, trace } from '../../memory.ts';

const [a, b] = [ref('a', '&mut String', 's', 'mut'), ref('b', '&mut String', 's', 'mut')];
const s = string('s', 'A', 2);

export const traces = [
  trace('&mut *a', `fn main() {
    let mut s = String::from("hi");
    let a = &mut s;
    let b = &mut *a;
    b.push('!');
    a.push('?');
    println!("{s}");
}`, [
    step(2, { main: [s] }, [letters('A', 'hi')], 's owns the letters.'),
    step(3, { main: [s, a] }, [letters('A', 'hi')], 'a borrows s for writing.'),
    step(4, { main: [s, a, b] }, [letters('A', 'hi')], 'b borrows the same String through a. Until b is done, a must wait.'),
    step(5, { main: [string('s', 'A', 3, 8), a, b] }, [letters('A', 'hi!', 8)], 'b changes s. This is the last use of b.'),
    step(6, { main: [string('s', 'A', 4, 8), a] }, [letters('A', 'hi!?', 8)], 'The loan of b is over, so a works again. This is the last use of a.'),
    step(7, { main: [string('s', 'A', 4, 8)] }, [letters('A', 'hi!?', 8)], 'Both loans are over, and s can be read.', 'hi!?'),
    step(8, { main: [gone(string('s', 'A', 4, 8))] }, [freed(letters('A', 'hi!?', 8))], 's frees the letters.', 'hi!?'),
  ], 'One square is one byte, and an empty square is reserved but not used. A reference leaves the picture after its last use. This is an illustration: the compiler may store the three parts of a String in another order, and growing may move the letters.'),
];
