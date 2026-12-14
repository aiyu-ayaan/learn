import { freed, gone, letters, step, string, trace } from '../../memory.ts';

const [s, text] = [string('s', 'A', 2), string('text', 'A', 2)];
const hi = letters('A', 'hi');
const long = letters('A', 'hi!', 8);
const t = string('t', 'A', 3, 8);

export const traces = [
  trace('show(s)', `fn show(text: String) {
    println!("{text}");
}

fn main() {
    let s = String::from("hi");
    show(s);
    println!("done");
}`, [
    step(6, { main: [s] }, [hi], 's owns the letters.'),
    step(1, { main: [gone(s, 'moved')], show: [{ ...text, copiedFrom: 's' }] }, [hi], 'The call moves the String into text. This is the same move as with =.'),
    step(2, { main: [gone(s, 'moved')], show: [text] }, [hi], 'text is the owner now, and prints.', 'hi'),
    step(3, { main: [gone(s, 'moved')], show: [gone(text)] }, [freed(hi)], 'The function ends, so its variable text ends. The letters are freed here, not in main.', 'hi'),
    step(8, { main: [gone(s, 'moved')] }, [], 'Back in main, s is empty. There is nothing left to use.', 'hi\ndone'),
  ]),
  trace('let t = mark(s)', `fn mark(mut text: String) -> String {
    text.push('!');
    text
}

fn main() {
    let s = String::from("hi");
    let t = mark(s);
    println!("{t}");
}`, [
    step(7, { main: [s] }, [hi], 's owns the letters.'),
    step(1, { main: [gone(s, 'moved')], mark: [{ ...text, copiedFrom: 's' }] }, [hi], 'The call moves the String into text.'),
    step(2, { main: [gone(s, 'moved')], mark: [string('text', 'A', 3, 8)] }, [long], 'text owns the letters, so it may change them. There was no room for a third one, so it reserves 8 bytes.'),
    step(3, { main: [gone(s, 'moved')], mark: [gone(string('text', 'A', 3, 8), 'moved')] }, [long], 'The last line gives the String back. It moves out, so the end of the function frees nothing.'),
    step(8, { main: [gone(s, 'moved'), t] }, [long], 't receives it. The letters have a new owner again.'),
    step(9, { main: [gone(s, 'moved'), t] }, [long], 't prints.', 'hi!'),
    step(10, { main: [gone(s, 'moved'), gone(t)] }, [freed(long)], 'main ends, and t frees the letters.', 'hi!'),
  ], 'One square is one byte, and an empty square is reserved but not used. This is an illustration: the compiler may store the three parts of a String in another order, and growing may move the letters.'),
];
