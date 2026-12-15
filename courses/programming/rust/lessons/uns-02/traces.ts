// Results from real runs with rustc 1.100.1 (edition 2024) and verified with cargo +nightly miri run (miri 0.1.0).
// size_of::<*const i32>() == 8, size_of::<*mut i32>() == 8, size_of::<Vec<i32>>() == 24.
import { CAVEAT, SMALL, freed, gone, int, numbers, step, trace, value } from '../../memory.ts';

const rawLocal = (name: string, type: '*const i32' | '*mut i32', local: string, via: 'shared' | 'mut', extra = {}) =>
  value(name, type, [{ name: 'ptr', bytes: 8, to: { local }, via }], extra);

const rawCell = (name: string, type: '*const i32' | '*mut i32', alloc: string, cell: number, via: 'shared' | 'mut', extra = {}) =>
  value(name, type, [{ name: 'ptr', bytes: 8, to: { alloc, cell }, via }], extra);

const vecNums = (name: string, alloc: string, len: number, cap = len, extra = {}) =>
  value(name, 'Vec<i32>', [
    { name: 'ptr', bytes: 8, to: { alloc }, via: 'owner' },
    { name: 'len', bytes: 8, text: String(len) },
    { name: 'cap', bytes: 8, text: String(cap) },
  ], extra);

const stackAlias = trace('&raw on stack', `fn main() {
    let mut score = 10;
    let r_mut = &raw mut score;
    let r_const: *const i32 = r_mut;
    unsafe {
        *r_mut = 25;
        println!("{} {}", *r_const, *r_mut);
    }
}`, [
  step(2, { main: [int('score', 10)] }, [], 'score holds 10 on the stack in 4 bytes.'),
  step(3, { main: [int('score', 10), rawLocal('r_mut', '*mut i32', 'score', 'mut')] }, [],
    '&raw mut score creates a mutable raw pointer to score without making a &mut reference. No unsafe block is needed.'),
  step(4, { main: [int('score', 10), rawLocal('r_mut', '*mut i32', 'score', 'mut'), rawLocal('r_const', '*const i32', 'score', 'shared', { copiedFrom: 'r_mut' })] }, [],
    'Copying r_mut into r_const gives both *mut i32 and *const i32 pointing at score at the same time. Still safe.'),
  step(6, { main: [int('score', 25), rawLocal('r_mut', '*mut i32', 'score', 'mut'), rawLocal('r_const', '*const i32', 'score', 'shared')] }, [],
    'Inside unsafe, *r_mut writes 25 straight into score.'),
  step(7, { main: [int('score', 25), rawLocal('r_mut', '*mut i32', 'score', 'mut'), rawLocal('r_const', '*const i32', 'score', 'shared')] }, [],
    'Both raw pointers point at the same 4 bytes, so *r_const and *r_mut both read 25.', '25 25'),
  step(9, { main: [gone(int('score', 25)), gone(rawLocal('r_mut', '*mut i32', 'score', 'mut')), gone(rawLocal('r_const', '*const i32', 'score', 'shared'))] }, [],
    'main ends. Raw pointers never run Drop or free their target.', '25 25'),
], `${SMALL} Raw pointers carry no borrow-checker locks; the blue and pink arrows only distinguish *const from *mut.`);

const heapStep = trace('pointer arithmetic', `fn main() {
    let mut nums = vec![10, 20];
    let first = nums.as_mut_ptr();
    let second = unsafe { first.add(1) };
    unsafe {
        *second = 99;
        println!("{} {}", *first, *second);
    }
}`, [
  step(2, { main: [vecNums('nums', 'A', 2)] }, [numbers('A', [10, 20])],
    'nums owns two i32 values (8 bytes total) on the heap.'),
  step(3, { main: [vecNums('nums', 'A', 2), rawCell('first', '*mut i32', 'A', 0, 'mut')] }, [numbers('A', [10, 20])],
    'nums.as_mut_ptr() returns a *mut i32 pointing at cell 0 on the heap. Creating it is safe.'),
  step(4, { main: [vecNums('nums', 'A', 2), rawCell('first', '*mut i32', 'A', 0, 'mut'), rawCell('second', '*mut i32', 'A', 1, 'mut')] }, [numbers('A', [10, 20])],
    'first.add(1) steps forward by 1 element (4 bytes, the size of i32) to cell 1. Pointer add is unsafe because it must stay in bounds of the allocation.'),
  step(6, { main: [vecNums('nums', 'A', 2), rawCell('first', '*mut i32', 'A', 0, 'mut'), rawCell('second', '*mut i32', 'A', 1, 'mut')] }, [numbers('A', [10, 99])],
    'Inside unsafe, *second = 99 overwrites the second element in place.'),
  step(7, { main: [vecNums('nums', 'A', 2), rawCell('first', '*mut i32', 'A', 0, 'mut'), rawCell('second', '*mut i32', 'A', 1, 'mut')] }, [numbers('A', [10, 99])],
    'Reading *first and *second prints 10 and 99.', '10 99'),
  step(9, { main: [gone(vecNums('nums', 'A', 2)), gone(rawCell('first', '*mut i32', 'A', 0, 'mut')), gone(rawCell('second', '*mut i32', 'A', 1, 'mut'))] }, [freed(numbers('A', [10, 99]))],
    'nums drops and frees the heap buffer. first and second do not own anything and do not free memory.', '10 99'),
], `${CAVEAT} Each i32 cell is 4 bytes, so first.add(1) advances the address by 4 bytes.`);

export const traces = [stackAlias, heapStep];
