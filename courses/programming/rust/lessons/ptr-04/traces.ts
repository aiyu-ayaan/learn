// Written by hand. The program was run with rustc 1.100.1; size_of_val of an Rc printed 8.
import { freed, gone, letters, step, trace, value } from '../../memory.ts';

const L = letters('L', 'hi');
const box = (strong: number) => ({
  id: 'R', state: 'live' as const,
  cells: [
    { name: 'strong', bytes: 8, text: String(strong) },
    { name: 'ptr', bytes: 8, to: { alloc: 'L' }, via: 'owner' as const },
    { name: 'len', bytes: 8, text: '2' },
    { name: 'cap', bytes: 8, text: '2' },
  ],
});
const rc = (name: string, extra = {}) => value(name, 'Rc<String>', [{ name: 'ptr', bytes: 8, to: { alloc: 'R' }, via: 'shared' }], extra);

export const traces = [
  trace('Two owners', `use std::rc::Rc;

fn main() {
    let a = Rc::new(String::from("hi"));
    let b = Rc::clone(&a);
    println!("{}", Rc::strong_count(&a));
    drop(a);
    println!("{} {}", b, Rc::strong_count(&b));
}`, [
    step(4, { main: [rc('a')] }, [box(1), L], 'Rc::new moves the String into a heap block, next to a counter. a points to that block. The strong count is 1.'),
    step(5, { main: [rc('a'), rc('b', { copiedFrom: 'a' })] }, [box(2), L], 'Rc::clone copies only the pointer, and adds 1 to the strong count. The String is not copied.'),
    step(6, { main: [rc('a'), rc('b')] }, [box(2), L], 'Two owners.', '2'),
    step(7, { main: [gone(rc('a'), 'moved'), rc('b')] }, [box(1), L], 'Dropping a subtracts 1. The count is not 0, so nothing is freed.', '2'),
    step(8, { main: [gone(rc('a'), 'moved'), rc('b')] }, [box(1), L], 'b still reaches the String.', '2\nhi 1'),
    step(9, { main: [gone(rc('a'), 'moved'), gone(rc('b'))] }, [freed(box(0)), freed(L)], 'Dropping b brings the count to 0. Now the String is dropped and the block is freed.', '2\nhi 1'),
  ], 'One square is one byte. This is an illustration: the block also holds a second counter, for weak references, left out here. Cycles and Weak uses it.'),
];
