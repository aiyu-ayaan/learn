// Results from real runs with rustc 1.100.1 (edition 2024).
import { CAVEAT, freed, gone, int, numbers, step, string, trace, value } from '../../memory.ts';

const rawPtr = (alloc: string) =>
  value('p', '*mut i32', [{ name: 'ptr', bytes: 8, to: { alloc }, via: 'owner' }]);

const vecLocal = (alloc: string, len: number, cap: number) =>
  string('v', alloc, len, cap, { type: 'Vec<i32>' });

const zstVec = (len: number, extra: { state?: 'live' | 'dropped' } = {}) =>
  value(
    'v',
    'Vec<()>',
    [
      { name: 'ptr', bytes: 8, text: 'dangling' },
      { name: 'len', bytes: 8, text: String(len) },
      { name: 'cap', bytes: 8, text: 'MAX' },
    ],
    extra,
  );

export const traces = [
  trace(
    'Allocate, realloc and free',
    `use std::alloc::{Layout, alloc, dealloc, realloc};
fn main() {
    let l1 = Layout::array::<i32>(1).unwrap();
    let p = unsafe { alloc(l1).cast::<i32>() };
    unsafe { p.write(10); }
    let l2 = Layout::array::<i32>(2).unwrap();
    let p = unsafe { realloc(p.cast(), l1, l2.size()).cast::<i32>() };
    unsafe { p.add(1).write(20); }
    println!("{} {}", unsafe { p.read() }, unsafe { p.add(1).read() });
    unsafe { dealloc(p.cast(), l2); }
}`,
    [
      step(4, { main: [rawPtr('A')] }, [numbers('A', [], 1)], 'alloc reserves 4 uninitialised bytes for one i32 on the heap.'),
      step(5, { main: [rawPtr('A')] }, [numbers('A', [10], 1)], 'ptr::write initialises slot 0 with 10 without dropping old garbage bytes.'),
      step(7, { main: [rawPtr('B')] }, [freed(numbers('A', [10], 1)), numbers('B', [10], 2)], 'realloc requests room for two i32s, copies 10 into the larger block, and frees the old block.'),
      step(8, { main: [rawPtr('B')] }, [numbers('B', [10, 20], 2)], 'p.add(1).write(20) writes 20 into slot 1 without touching slot 0.'),
      step(9, { main: [rawPtr('B')] }, [numbers('B', [10, 20], 2)], 'Reading both slots prints 10 20.', '10 20'),
      step(10, { main: [gone(rawPtr('B'))] }, [freed(numbers('B', [10, 20], 2))], 'dealloc returns the 8-byte block to the allocator using the matching Layout l2.', '10 20'),
    ],
    `${CAVEAT} realloc may sometimes grow a block in place without moving it to a new address.`,
  ),
  trace(
    'Drain keeps capacity',
    `fn main() {
    let mut v = Vec::with_capacity(2);
    v.push(10);
    v.push(20);
    let first = v.drain(..).next().unwrap();
    println!("{first} {} {}", v.len(), v.capacity());
}`,
    [
      step(2, { main: [vecLocal('A', 0, 2)] }, [numbers('A', [], 2)], 'with_capacity(2) allocates room for two i32 values with length 0.'),
      step(3, { main: [vecLocal('A', 1, 2)] }, [numbers('A', [10], 2)], 'push(10) writes 10 into slot 0 and bumps len to 1.'),
      step(4, { main: [vecLocal('A', 2, 2)] }, [numbers('A', [10, 20], 2)], 'push(20) writes 20 into slot 1 and bumps len to 2.'),
      step(5, { main: [vecLocal('A', 0, 2), int('first', 10)] }, [numbers('A', [], 2)], 'drain sets len to 0, moves 10 into first, and drops 20 when the Drain ends. The 2-slot buffer stays allocated.'),
      step(6, { main: [vecLocal('A', 0, 2), int('first', 10)] }, [numbers('A', [], 2)], 'v is empty (len 0) yet keeps capacity 2 ready for reuse.', '10 0 2'),
      step(7, { main: [gone(vecLocal('A', 0, 2)), gone(int('first', 10))] }, [freed(numbers('A', [], 2))], 'When v leaves scope, RawVec frees the heap buffer.', '10 0 2'),
    ],
  ),
  trace(
    'Zero-sized type ()',
    `fn main() {
    let mut v = Vec::new();
    v.push(());
    v.push(());
    println!("{} {}", v.len(), v.capacity() == usize::MAX);
}`,
    [
      step(2, { main: [zstVec(0)] }, [], 'For zero-sized (), no heap memory is allocated: ptr is a dangling aligned address and cap is usize::MAX.'),
      step(3, { main: [zstVec(1)] }, [], 'push(()) increments len to 1 without calling alloc.'),
      step(4, { main: [zstVec(2)] }, [], 'push(()) increments len to 2. The heap is still empty.'),
      step(5, { main: [zstVec(2)] }, [], 'len is 2 and capacity equals usize::MAX.', '2 true'),
      step(6, { main: [zstVec(2, { state: 'dropped' })] }, [], 'Dropping v skips dealloc because size_of::<()>() == 0.', '2 true'),
    ],
    'One square is one byte. Zero-sized values take 0 bytes, so the heap stays empty.',
  ),
];
