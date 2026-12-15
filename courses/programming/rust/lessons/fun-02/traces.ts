// Written by hand. The programs were run with rustc 1.100.1. size_of_val printed 8 for a closure
// that borrows one String, and 24 for one that owns it. vec![1] had capacity 1, and 4 after one push.
import { CAVEAT, freed, gone, letters, numbers, step, string, trace, value } from '../../memory.ts';

const S = letters('A', 'hi');
const s = string('s', 'A', 2);

const show = value('show', 'closure', [{ name: 's', bytes: 8, to: { local: 's' }, via: 'shared' }]);
const shared = trace('By reference', `fn main() {
    let s = String::from("hi");
    let show = || println!("{s}");
    show();
    println!("{s}");
}`, [
  step(2, { main: [s] }, [S], 's owns the letters.'),
  step(3, { main: [s, show] }, [S], 'The body only reads s, so show captures a shared reference: the address of s.'),
  step(4, { main: [s, show] }, [S], 'show() follows the address and prints.', 'hi'),
  step(5, { main: [s, show] }, [S], 's was only borrowed, so main can still use it.', 'hi\nhi'),
  step(6, { main: [gone(s), gone(show)] }, [freed(S)], 'show owns nothing. s frees the letters.', 'hi\nhi'),
]);

const list = (alloc: string, len: number, cap: number) => string('list', alloc, len, cap, { type: 'Vec<i32>' });
const add = value('add', 'closure', [{ name: 'list', bytes: 8, to: { local: 'list' }, via: 'mut' }]);
const mutable = trace('By mutable reference', `fn main() {
    let mut list = vec![1];
    let mut add = || list.push(2);
    add();
    println!("{list:?}");
}`, [
  step(2, { main: [list('B', 1, 1)] }, [numbers('B', [1])], 'list holds one number, with room for one.'),
  step(3, { main: [list('B', 1, 1), add] }, [numbers('B', [1])], 'The body changes list, so add captures a mutable reference. While add can still be called, nobody else may use list.'),
  step(4, { main: [list('C', 2, 4), add] }, [freed(numbers('B', [1])), numbers('C', [1, 2], 4)], 'add() pushes through the reference. The Vec is full, so it moves to a block with room for four.'),
  step(5, { main: [list('C', 2, 4), add] }, [numbers('C', [1, 2], 4)], 'add is not called again, so its borrow is over, and list can be read. The arrow stays in the picture until add is dropped, but nothing uses it.', '[1, 2]'),
  step(6, { main: [gone(list('C', 2, 4)), gone(add)] }, [freed(numbers('C', [1, 2], 4))], 'list frees its block.', '[1, 2]'),
], `${CAVEAT} A Vec has the same three parts as a String.`);

const own = value('own', 'closure', [
  { name: 's.ptr', bytes: 8, to: { alloc: 'A' }, via: 'owner' },
  { name: 's.len', bytes: 8, text: '2' },
  { name: 's.cap', bytes: 8, text: '2' },
], { copiedFrom: 's' });
const moved = trace('By move', `fn main() {
    let s = String::from("hi");
    let own = move || println!("{s}");
    own();
    own();
}`, [
  step(2, { main: [s] }, [S], 's owns the letters.'),
  step(3, { main: [gone(s, 'moved'), own] }, [S], 'move makes the closure take s itself. Its 24 bytes are copied into own, and s can no longer be used.'),
  step(4, { main: [gone(s, 'moved'), { ...own, copiedFrom: undefined }] }, [S], 'own() prints the letters it owns.', 'hi'),
  step(5, { main: [gone(s, 'moved'), { ...own, copiedFrom: undefined }] }, [S], 'The body only reads, so own can be called again.', 'hi\nhi'),
  step(6, { main: [gone(s, 'moved'), gone({ ...own, copiedFrom: undefined })] }, [freed(S)], 'Dropping own drops the String inside it, which frees the letters.', 'hi\nhi'),
]);

export const traces = [shared, mutable, moved];
