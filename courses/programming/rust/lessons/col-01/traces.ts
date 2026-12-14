import { CAVEAT, freed, gone, numbers, step, string, trace } from '../../memory.ts';

const v = (alloc: string, len: number, cap: number) => string('v', alloc, len, cap, { type: 'Vec<i32>' });

export const traces = [
  trace('Push past the capacity', `fn main() {
    let mut v: Vec<i32> = Vec::with_capacity(2);
    v.push(5);
    v.push(6);
    v.push(7);
    println!("{} {}", v.len(), v.capacity());
}`, [
    step(2, { main: [v('A', 0, 2)] }, [numbers('A', [], 2)], 'with_capacity asks for room for two numbers. The length is 0: nothing is stored yet.'),
    step(3, { main: [v('A', 1, 2)] }, [numbers('A', [5], 2)], 'push writes into the free room and raises the length. No new memory is needed.'),
    step(4, { main: [v('A', 2, 2)] }, [numbers('A', [5, 6])], 'Length and capacity are equal now. The room is full.'),
    step(5, { main: [v('B', 3, 4)] }, [freed(numbers('A', [5, 6])), numbers('B', [5, 6, 7], 4)], 'There is no room for 7. The Vec gets a larger block, moves the numbers there, and frees the old one.'),
    step(6, { main: [v('B', 3, 4)] }, [numbers('B', [5, 6, 7], 4)], 'Three numbers, room for four. The next push is cheap again.', '3 4'),
    step(7, { main: [gone(v('B', 3, 4))] }, [freed(numbers('B', [5, 6, 7], 4))], 'v goes away, and its block is freed.', '3 4'),
  ], `${CAVEAT} Sometimes the system can make a block larger where it is. Then nothing has to move.`),
  trace('Pop and clear', `fn main() {
    let mut v: Vec<i32> = Vec::with_capacity(4);
    v.push(5);
    v.push(6);
    v.pop();
    v.clear();
    println!("{} {}", v.len(), v.capacity());
}`, [
    step(2, { main: [v('A', 0, 4)] }, [numbers('A', [], 4)], 'Room for four numbers.'),
    step(3, { main: [v('A', 1, 4)] }, [numbers('A', [5], 4)], 'One number is stored.'),
    step(4, { main: [v('A', 2, 4)] }, [numbers('A', [5, 6], 4)], 'Two numbers are stored.'),
    step(5, { main: [v('A', 1, 4)] }, [numbers('A', [5], 4)], 'pop takes the last number out. The room stays.'),
    step(6, { main: [v('A', 0, 4)] }, [numbers('A', [], 4)], 'clear removes the rest. The block on the heap is still as large as before.'),
    step(7, { main: [v('A', 0, 4)] }, [numbers('A', [], 4)], 'Empty, but ready for four numbers without asking for memory.', '0 4'),
  ]),
];
