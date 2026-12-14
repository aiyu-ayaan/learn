import { CAVEAT, freed, gone, int, letters, slice, step, string, trace } from '../../memory.ts';

const s = (len: number) => string('s', 'A', len, 8);
const line = string('line', 'A', 5);
const A = letters('A', 'tea=3');
const name = slice('name', '&str', 'A', 0, 3);
const count = slice('count', '&str', 'A', 4, 1);

export const traces = [
  trace('Build a String', `fn main() {
    let mut s = String::with_capacity(8);
    s.push('h');
    s.push_str("ello");
    let t = s + "!";
    println!("{t} {} {}", t.len(), t.capacity());
}`, [
    step(2, { main: [s(0)] }, [letters('A', '', 8)], 'A String is a Vec of bytes. This one has room for eight, and is empty.'),
    step(3, { main: [s(1)] }, [letters('A', 'h', 8)], 'push adds one char at the end.'),
    step(4, { main: [s(5)] }, [letters('A', 'hello', 8)], 'push_str adds a whole text. There is enough room, so nothing moves.'),
    step(5, { main: [gone(s(5), 'moved'), { ...string('t', 'A', 6, 8), copiedFrom: 's' }] }, [letters('A', 'hello!', 8)], 'plus takes s, writes ! behind it, and gives the same block to t. s has moved.'),
    step(6, { main: [gone(s(5), 'moved'), string('t', 'A', 6, 8)] }, [letters('A', 'hello!', 8)], 'Six bytes are used, and eight are reserved.', 'hello! 6 8'),
    step(7, { main: [gone(s(5), 'moved'), gone(string('t', 'A', 6, 8))] }, [freed(letters('A', 'hello!', 8))], 't frees the block. s owns nothing.', 'hello! 6 8'),
  ]),
  trace('Take a String apart', `fn main() {
    let line = String::from("tea=3");
    let (name, count) = line.split_once('=').unwrap();
    let count: i32 = count.parse().unwrap();
    println!("{name} {}", count + 1);
}`, [
    step(2, { main: [line] }, [A], 'One line of text on the heap.'),
    step(3, { main: [line, name, count] }, [A], 'split_once finds the = and gives two slices. Both point into line, and no letter is copied.'),
    step(4, { main: [line, name, count, int('count ', 3, { id: 'number' })] }, [A], 'parse reads the digits and makes a real number. The new count hides the old one.'),
    step(5, { main: [line, name, count, int('count ', 3, { id: 'number' })] }, [A], 'Now you can calculate with it.', 'tea 4'),
    step(6, { main: [gone(line), gone(name), gone(count), gone(int('count ', 3, { id: 'number' }))] }, [freed(A)], 'Only line owns letters, so only line frees them.', 'tea 4'),
  ], CAVEAT),
];
