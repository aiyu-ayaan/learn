import { freed, gone, letters, step, string, trace, value } from '../../memory.ts';

const id = value('id', 'u32', [{ bytes: 4, text: '7' }]);
const text = string('text', 'A', 6, 10);
const s = string('s', 'A', 6, 10);
const A = letters('A', 'user 7', 10);

export const traces = [
  trace('label', `fn label(id: u32) -> String {
    let text = format!("user {id}");
    text
}

fn main() {
    let s = label(7);
    println!("{s}");
}`, [
    step(1, { main: [], label: [id] }, [], 'main calls label. The function gets its own frame on the stack.'),
    step(2, { main: [], label: [id, text] }, [A], 'format! makes a new String. text owns it.'),
    step(3, { main: [], label: [id, gone(text, 'moved')] }, [A], 'The String moves out. A reference to text would now be an address inside this frame.'),
    step(7, { main: [s] }, [A], 'The frame of label is gone, and text with it. s owns the letters, so nothing is missing.'),
    step(8, { main: [s] }, [A], 's prints.', 'user 7'),
    step(9, { main: [gone(s)] }, [freed(A)], 's frees the letters.', 'user 7'),
  ], 'One square is one byte, and an empty square is reserved but not used. This is an illustration: the compiler may store the three parts of a String in another order, and it often builds a returned value directly in the frame of the caller.'),
];
