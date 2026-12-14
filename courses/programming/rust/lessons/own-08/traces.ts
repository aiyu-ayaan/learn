import { freed, gone, numbers, step, string, trace } from '../../memory.ts';
import type { Local } from '../../../../../src/lib/trace.ts';

const v = string('v', 'A', 2, 2, { type: 'Vec<i32>' });
const grown = string('v', 'B', 3, 4, { type: 'Vec<i32>' });
const first: Local = { id: 'first', name: 'first', type: '&i32', state: 'live', fields: [{ name: 'ptr', bytes: 8, to: { alloc: 'A' }, via: 'shared' }] };
const A = numbers('A', [1, 2]);
const B = numbers('B', [1, 2, 3], 4);

export const traces = [
  trace('push', `fn main() {
    let mut v = vec![1, 2];
    let first = &v[0];
    println!("{first}");
    v.push(3);
    println!("{v:?}");
}`, [
    step(2, { main: [v] }, [A], 'v owns two numbers. There is room for exactly two.'),
    step(3, { main: [v, first] }, [A], 'first holds the address of the first number.'),
    step(4, { main: [v, first] }, [A], 'This is the last line that uses first.', '1'),
    step(5, { main: [grown, first] }, [freed(A), { ...B, copiedFrom: 'A' }], 'There is no room for a third number. v gets a larger place, the numbers are copied, and the old place is freed. Look at first: it still holds the old address.', '1'),
    step(6, { main: [grown, first] }, [freed(A), B], 'v is fine. Using first here would read freed memory, and that is why Rust does not let you.', '1\n[1, 2, 3]'),
    step(7, { main: [gone(grown), gone(first)] }, [freed(A), freed(B)], 'v frees the numbers.', '1\n[1, 2, 3]'),
  ], 'One square is one byte, and an empty cell is reserved but not used. This is an illustration: when the memory after the numbers is free, a Vec can also grow in place. Your program cannot know which of the two will happen.'),
];
