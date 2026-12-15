// Written by hand. The program was run with rustc 1.100.1; size_of::<Cow<str>>() printed 24.
import { freed, gone, letters, slice, step, string, trace, value } from '../../memory.ts';

const program = (word: string) => `use std::borrow::Cow;

fn tidy(input: &str) -> Cow<'_, str> {
    if input.contains(' ') {
        Cow::Owned(input.replace(' ', "_"))
    } else {
        Cow::Borrowed(input)
    }
}

fn main() {
    let text = String::from("${word}");
    let out = tidy(&text);
    println!("{out}");
}`;

const borrowedCow = value('out', 'Cow<str>', [{ name: 'Borrowed', bytes: 8, to: { alloc: 'A' }, via: 'shared' }, { name: 'len', bytes: 8, text: '2' }, { bytes: 8 }]);
const T1 = letters('A', 'hi');
const text1 = string('text', 'A', 2);
const quiet = trace('No space: borrow', program('hi'), [
  step(12, { main: [text1] }, [T1], 'text owns two letters.'),
  step(4, { main: [text1], tidy: [slice('input', '&str', 'A', 0, 2)] }, [T1], 'tidy gets a slice of text. There is no space to replace.'),
  step(7, { main: [text1], tidy: [slice('input', '&str', 'A', 0, 2)] }, [T1], 'So it returns Cow::Borrowed: the same slice, wrapped. Nothing is copied.'),
  step(13, { main: [text1, borrowedCow] }, [T1], 'out points into text. It may live no longer than text.'),
  step(14, { main: [text1, borrowedCow] }, [T1], 'Printing reads the letters of text.', 'hi'),
  step(15, { main: [gone(text1), gone(borrowedCow)] }, [freed(T1)], 'out owned nothing. text frees the letters.', 'hi'),
], 'One square is one byte. This is an illustration: Cow<str> is 24 bytes, and the compiler decides how each variant uses them.');

const T2 = letters('A', 'a b');
const R = letters('B', 'a_b');
const text2 = string('text', 'A', 3);
const ownedCow = value('out', 'Cow<str>', [{ name: 'Owned.ptr', bytes: 8, to: { alloc: 'B' }, via: 'owner' }, { name: 'len', bytes: 8, text: '3' }, { name: 'cap', bytes: 8, text: '3' }]);
const loud = trace('A space: copy', program('a b'), [
  step(12, { main: [text2] }, [T2], 'text owns three letters, one of them a space.'),
  step(4, { main: [text2], tidy: [slice('input', '&str', 'A', 0, 3)] }, [T2], 'tidy gets a slice of text, and finds a space.'),
  step(5, { main: [text2], tidy: [slice('input', '&str', 'A', 0, 3)] }, [T2, { ...R, copiedFrom: 'A' }], 'replace builds a new String with the change. Only this path pays for a copy.'),
  step(13, { main: [text2, ownedCow] }, [T2, R], 'out is Cow::Owned: it owns the new String.'),
  step(14, { main: [text2, ownedCow] }, [T2, R], 'Printing reads the new letters.', 'a_b'),
  step(15, { main: [gone(text2), gone(ownedCow)] }, [freed(T2), freed(R)], 'out frees its String, and text frees the original.', 'a_b'),
], 'One square is one byte. This is an illustration: Cow<str> is 24 bytes, and the compiler decides how each variant uses them.');

export const traces = [quiet, loud];
