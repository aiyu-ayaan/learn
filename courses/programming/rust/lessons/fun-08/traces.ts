// Written by hand. Both programs were run with rustc 1.100.1.
import { CAVEAT, freed, gone, int, numbers, step, string, trace, value } from '../../memory.ts';

const v = string('v', 'A', 2, 2, { type: 'Vec<i32>' });
const A = numbers('A', [1, 2]);
const iter = (cell: number) => value('(loop)', 'Iter<i32>', [{ name: 'ptr', bytes: 8, to: { alloc: 'A', cell }, via: 'shared' }, { name: 'end', bytes: 8, text: 'after 2' }]);
const xref = (cell: number) => value('x', '&i32', [{ name: 'ptr', bytes: 8, to: { alloc: 'A', cell }, via: 'shared' }]);

const borrowed = trace('for x in &v', `fn main() {
    let v = vec![1, 2];
    for x in &v {
        println!("{x}");
    }
    println!("{}", v.len());
}`, [
  step(2, { main: [v] }, [A], 'v owns two numbers on the heap.'),
  step(3, { main: [v, iter(0), xref(0)] }, [A], 'The loop calls (&v).into_iter(), which is v.iter(). The hidden iterator borrows v. x is a reference to the first item.'),
  step(4, { main: [v, iter(1), xref(0)] }, [A], 'println! follows x to the number.', '1'),
  step(3, { main: [v, iter(1), xref(1)] }, [A], 'next() gives a reference to the second item.', '1'),
  step(4, { main: [v, iter(1), xref(1)] }, [A], 'The second number is printed.', '1\n2'),
  step(6, { main: [v, gone(iter(1)), gone(xref(1))] }, [A], 'next() returned None, so the loop ended. v was only borrowed, and still owns its numbers.', '1\n2\n2'),
  step(7, { main: [gone(v), gone(iter(1)), gone(xref(1))] }, [freed(A)], 'v frees its numbers.', '1\n2\n2'),
], `${CAVEAT} The loop's iterator has no name in the program; (loop) stands for it.`);

const owning = (cell: number) => value('(loop)', 'IntoIter<i32>', [{ name: 'buf', bytes: 8, to: { alloc: 'A' }, via: 'owner' }, { name: 'ptr', bytes: 8, to: { alloc: 'A', cell }, via: 'shared' }, { name: 'cap', bytes: 8, text: '2' }, { name: 'end', bytes: 8, text: 'after 2' }]);
const moved = trace('for x in v', `fn main() {
    let v = vec![1, 2];
    for x in v {
        println!("{x}");
    }
}`, [
  step(2, { main: [v] }, [A], 'v owns two numbers on the heap.'),
  step(3, { main: [gone(v, 'moved'), owning(1), int('x', 1)] }, [A], 'The loop calls v.into_iter(). v moves into the hidden iterator, which now owns the heap block. x is the first number itself, not a reference.'),
  step(4, { main: [gone(v, 'moved'), owning(1), int('x', 1)] }, [A], 'x is printed.', '1'),
  step(3, { main: [gone(v, 'moved'), owning(2 - 1), int('x', 2)] }, [A], 'next() moves the second number out into x.', '1'),
  step(4, { main: [gone(v, 'moved'), owning(1), int('x', 2)] }, [A], 'x is printed.', '1\n2'),
  step(5, { main: [gone(v, 'moved'), gone(owning(1)), gone(int('x', 2))] }, [freed(A)], 'The loop ends, and the iterator is dropped. It owned the block, so it frees it here, before main ends.', '1\n2'),
], `${CAVEAT} IntoIter has these four parts in the standard library today, but they are private and may change. The loop's iterator has no name in the program; (loop) stands for it.`);

export const traces = [borrowed, moved];
