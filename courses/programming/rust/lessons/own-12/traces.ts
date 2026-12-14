import { freed, gone, letters, slice, step, string, trace } from '../../memory.ts';

const s = string('s', 'A', 5);
const A = letters('A', 'hello');

export const traces = [
  trace('&s[1..3]', `fn main() {
    let s = String::from("hello");
    let all = &s[..];
    let part = &s[1..3];
    println!("{all} {part}");
}`, [
    step(2, { main: [s] }, [A], 's owns five letters.'),
    step(3, { main: [s, slice('all', '&str', 'A', 0, 5)] }, [A], 'all points straight at the letters, and stores how many belong to it.'),
    step(4, { main: [s, slice('all', '&str', 'A', 0, 5), slice('part', '&str', 'A', 1, 2)] }, [A], 'part starts at the second letter and has a length of 2. No letter was copied.'),
    step(5, { main: [s, slice('all', '&str', 'A', 0, 5), slice('part', '&str', 'A', 1, 2)] }, [A], 'Each slice prints its own part of the same memory.', 'hello el'),
    step(6, { main: [gone(s), gone(slice('all', '&str', 'A', 0, 5)), gone(slice('part', '&str', 'A', 1, 2))] }, [freed(A)], 's frees the letters. The slices own nothing.', 'hello el'),
  ]),
];
