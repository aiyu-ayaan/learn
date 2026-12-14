import { freed, gone, letters, ref, step, string, trace } from '../../memory.ts';

const s = string('s', 'A', 2);
const after = string('s', 'A', 3, 8);
const A = letters('A', 'hi');
const long = letters('A', 'hi!', 8);
const text = ref('text', '&mut String', 's', 'mut');

export const traces = [
  trace('add_mark', `fn add_mark(text: &mut String) {
    text.push('!');
}

fn main() {
    let mut s = String::from("hi");
    add_mark(&mut s);
    println!("{s}");
}`, [
    step(6, { main: [s] }, [A], 's owns the letters. mut says that s may change.'),
    step(1, { main: [s], add_mark: [text] }, [A], '&mut s lends s for writing. While text is in use, nobody else may read or change s.'),
    step(2, { main: [after], add_mark: [text] }, [long], 'push goes through the reference. It changes the length and the capacity in s, and adds a letter on the heap.'),
    step(3, { main: [after] }, [long], 'The function ends, and the loan is over. s is free to use again.'),
    step(8, { main: [after] }, [long], 's sees the change, because there was only ever one String.', 'hi!'),
    step(9, { main: [gone(after)] }, [freed(long)], 's frees the letters.', 'hi!'),
  ], 'One square is one byte, and an empty square is reserved but not used. This is an illustration: the compiler may store the three parts of a String in another order, and growing may move the letters.'),
];
