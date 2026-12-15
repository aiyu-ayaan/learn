// Written by hand. Both programs were run with rustc 1.100.1. size_of::<List>() printed 16, size_of::<Box<List>>() 8.
import { SMALL, freed, gone, int, step, trace, value } from '../../memory.ts';

const A = { id: 'A', state: 'live' as const, cells: [{ bytes: 4, text: '5' }] };
const b = value('b', 'Box<i32>', [{ name: 'ptr', bytes: 8, to: { alloc: 'A' }, via: 'owner' }]);
const one = trace('Box::new(5)', `fn main() {
    let b = Box::new(5);
    let n = *b + 1;
    println!("{b} {n}");
}`, [
  step(2, { main: [b] }, [A], 'Box::new puts the 5 on the heap. b is only a pointer, 8 bytes, and it owns the heap value.'),
  step(3, { main: [b, int('n', 6)] }, [A], '*b follows the pointer and reads 5. n is an ordinary i32 on the stack.'),
  step(4, { main: [b, int('n', 6)] }, [A], 'println! follows the pointer for b too.', '5 6'),
  step(5, { main: [gone(b), gone(int('n', 6))] }, [freed(A)], 'b goes out of scope. Dropping a Box frees what it points to.', '5 6'),
], `${SMALL} A Box of a small number is unusual; it is used here to show the pointer.`);

const node = (id: string, n: string, to?: string) => ({
  id, state: 'live' as const,
  cells: to ? [{ name: 'Cons', bytes: 8, text: n }, { name: 'next', bytes: 8, to: { alloc: to }, via: 'owner' as const }] : [{ bytes: 16, text: 'Nil' }],
});
const list = value('list', 'List', [{ name: 'Cons', bytes: 8, text: '1' }, { name: 'next', bytes: 8, to: { alloc: 'B' }, via: 'owner' }]);
const recursive = trace('A recursive list', `#[derive(Debug)]
enum List {
    Cons(i32, Box<List>),
    Nil,
}

use List::{Cons, Nil};

fn main() {
    let list = Cons(1, Box::new(Cons(2, Box::new(Nil))));
    println!("{list:?}");
}`, [
  step(10, { main: [list] }, [node('B', '2', 'C'), node('C', '')], 'Every List is 16 bytes: a tag with the number, and a Box. Each Box points to the next List on the heap. Without the Box, a List would have to contain a whole List.'),
  step(11, { main: [list] }, [node('B', '2', 'C'), node('C', '')], 'Debug follows the boxes to the end.', 'Cons(1, Cons(2, Nil))'),
  step(12, { main: [gone(list)] }, [freed(node('B', '2', 'C')), freed(node('C', ''))], 'Dropping list drops its Box, which drops the next List and its Box, down to Nil.', 'Cons(1, Cons(2, Nil))'),
], 'One square is one byte. This is an illustration: the compiler chooses how to pack the tag and the number into the first 8 bytes.');

export const traces = [one, recursive];
