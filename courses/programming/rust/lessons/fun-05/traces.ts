// Written by hand. The program was run with rustc 1.100.1; size_of_val(&v.iter()) printed 16.
import { CAVEAT, freed, gone, numbers, step, string, trace, value } from '../../memory.ts';

const v = string('v', 'A', 3, 3, { type: 'Vec<i32>' });
const A = numbers('A', [1, 2, 3]);
const it = (cell: number | null) => value('it', 'Iter<i32>', [
  cell === null ? { name: 'ptr', bytes: 8, text: '= end' } : { name: 'ptr', bytes: 8, to: { alloc: 'A', cell }, via: 'shared' },
  { name: 'end', bytes: 8, text: 'after 3' },
]);
const some = (name: string, cell: number) => value(name, 'Option<&i32>', [{ name: 'Some', bytes: 8, to: { alloc: 'A', cell }, via: 'shared' }]);
const none = value('d', 'Option<&i32>', [{ bytes: 8, text: 'None' }]);

export const traces = [
  trace('Call next by hand', `fn main() {
    let v = vec![1, 2, 3];
    let mut it = v.iter();
    let a = it.next();
    let b = it.next();
    let c = it.next();
    let d = it.next();
    println!("{a:?} {b:?} {c:?} {d:?}");
}`, [
    step(2, { main: [v] }, [A], 'v owns three numbers on the heap.'),
    step(3, { main: [v, it(0)] }, [A], 'iter() makes 16 bytes: a pointer to the next item, and one to the end. Nothing is read yet.'),
    step(4, { main: [v, it(1), some('a', 0)] }, [A], 'next() hands out a reference to the item at ptr, and moves ptr one item on.'),
    step(5, { main: [v, it(2), some('a', 0), some('b', 1)] }, [A], 'Each call does one step of work, and no more.'),
    step(6, { main: [v, it(null), some('a', 0), some('b', 1), some('c', 2)] }, [A], 'ptr has reached end. The iterator has nothing left.'),
    step(7, { main: [v, it(null), some('a', 0), some('b', 1), some('c', 2), none] }, [A], 'next() returns None. That is how a for loop knows when to stop.'),
    step(8, { main: [v, it(null), some('a', 0), some('b', 1), some('c', 2), none] }, [A], 'The references point into v, which still owns the numbers.', 'Some(1) Some(2) Some(3) None'),
    step(9, { main: [gone(v), gone(it(null)), gone(some('a', 0)), gone(some('b', 1)), gone(some('c', 2)), gone(none)] }, [freed(A)], 'v frees its numbers. The iterator owned nothing.', 'Some(1) Some(2) Some(3) None'),
  ], `${CAVEAT} The real end pointer holds the address just after the last item; here it is written as text.`),
];
