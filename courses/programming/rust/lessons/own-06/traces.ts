import { freed, gone, letters, ref, step, string, trace, value } from '../../memory.ts';

const s = string('s', 'A', 2);
const A = letters('A', 'hi');
const n = value('n', 'usize', [{ bytes: 8, text: '2' }]);
const [a, b] = [ref('a', '&String', 's'), ref('b', '&String', 's')];

export const traces = [
  trace('length(&s)', `fn length(text: &String) -> usize {
    text.len()
}

fn main() {
    let s = String::from("hi");
    let n = length(&s);
    println!("{s} {n}");
}`, [
    step(6, { main: [s] }, [A], 's owns the letters.'),
    step(1, { main: [s], length: [ref('text', '&String', 's')] }, [A], '&s makes a reference: the address of s. text can read s, but does not own it.'),
    step(2, { main: [s], length: [ref('text', '&String', 's')] }, [A], 'len follows the address to s and reads the length there.'),
    step(7, { main: [s, n] }, [A], 'The function is done and its reference is gone. Nothing is freed, because a reference owns nothing.'),
    step(8, { main: [s, n] }, [A], 's never moved, so it still works.', 'hi 2'),
    step(9, { main: [gone(s), gone(n)] }, [freed(A)], 's is still the only owner, and frees the letters.', 'hi 2'),
  ]),
  trace('two readers', `fn main() {
    let s = String::from("hi");
    let a = &s;
    let b = &s;
    println!("{a} {b} {s}");
}`, [
    step(2, { main: [s] }, [A], 's owns the letters.'),
    step(3, { main: [s, a] }, [A], 'a holds the address of s.'),
    step(4, { main: [s, a, b] }, [A], 'b holds the same address. Any number of readers is fine.'),
    step(5, { main: [s, a, b] }, [A], 'The owner can read too, while others are reading.', 'hi hi hi'),
    step(6, { main: [gone(s), gone(a), gone(b)] }, [freed(A)], 'Only s frees the letters.', 'hi hi hi'),
  ]),
];
