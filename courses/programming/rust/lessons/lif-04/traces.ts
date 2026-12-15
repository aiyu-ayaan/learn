// Written by hand. Both programs were run with rustc 1.100.1.
import { gone, freed, letters, slice, step, string, trace, value } from '../../memory.ts';

const program = (head: string, field: string, make: string) => `struct Highlight${head} {
    part: ${field},
}

fn main() {
    let text = String::from("Call me. Now");
    let first = text.split('.').next().unwrap();
    let h = Highlight { part: ${make} };
    println!("{}", h.part);
}`;

const T = letters('A', 'Call me. Now');
const text = string('text', 'A', 12);
const first = slice('first', '&str', 'A', 0, 7);
const h = value('h', 'Highlight', [{ name: 'part.ptr', bytes: 8, to: { alloc: 'A', cell: 0 }, via: 'shared' }, { name: 'part.len', bytes: 8, text: '7' }]);
const begin = [
  step(5, { main: [] }, [], 'main starts. It has no variables yet.'),
  step(6, { main: [text] }, [T], 'The 12 letters go on the heap. text owns them.'),
  step(7, { main: [text, first] }, [T], 'first is a slice of the first 7 letters: an address into text, and a length. Nothing is copied.'),
];

const borrowed = trace("part: &'a str", program("<'a>", "&'a str", 'first'), [
  ...begin,
  step(8, { main: [text, first, h] }, [T],
    "h holds a copy of the slice. It points into the letters of text, so h may live no longer than text: that is what 'a says."),
  step(9, { main: [text, first, h] }, [T],
    'println! follows the address in h to the letters of text.', 'Call me'),
  step(10, { main: [gone(text), gone(first), gone(h)] }, [freed(T)],
    'h and first are dropped first, then text frees the letters. No reference outlives them.', 'Call me'),
], "One square is one byte. This is an illustration: the compiler may store the parts of a String and of a slice in another order.");

const C = letters('B', 'Call me');
const owned = trace('part: String', program('', 'String', 'first.to_string()'), [
  ...begin,
  step(8, { main: [text, first, { ...string('h', 'B', 7), type: 'Highlight' }] }, [T, { ...C, copiedFrom: 'A' }],
    'to_string copies the 7 letters to a new place on the heap. h owns its own copy, and needs no lifetime.'),
  step(9, { main: [text, first, { ...string('h', 'B', 7), type: 'Highlight' }] }, [T, C],
    'println! prints the letters that h owns.', 'Call me'),
  step(10, { main: [gone(text), gone(first), gone({ ...string('h', 'B', 7), type: 'Highlight' })] }, [freed(T), freed(C)],
    'h frees its copy, and text frees the original. Each owner frees its own letters.', 'Call me'),
]);

export const traces = [borrowed, owned];
