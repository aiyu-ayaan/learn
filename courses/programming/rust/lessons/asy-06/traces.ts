// Results from real runs with rustc 1.100.1 (edition 2024) on Linux.
// Shows why moving a self-referential struct breaks its internal pointer, and how Pin<Box<T>> keeps it at one heap address.
import type { Allocation, Local } from '../../../../../src/lib/trace.ts';
import { freed, gone, step, trace, value } from '../../memory.ts';

const CAVEAT =
  'One square is one byte. This is an illustration: the compiler may reorder fields inside Note, and PhantomPinned is zero-sized (0 bytes).';

const stackSource = `struct Note {
    val: i64,
    ptr: *const i64,
}
fn main() {
    let mut a = Note { val: 42, ptr: std::ptr::null() };
    a.ptr = &a.val;
    let b = a;
    println!("points inside b: {}", std::ptr::eq(b.ptr, &b.val));
}`;

const aNull = value('a', 'Note', [
  { name: 'val', bytes: 8, text: '42' },
  { name: 'ptr', bytes: 8, text: 'null' },
]);
const aSelf = value('a', 'Note', [
  { name: 'val', bytes: 8, text: '42' },
  { name: 'ptr', bytes: 8, to: { local: 'a' }, via: 'shared' },
]);
const bDangling = value(
  'b',
  'Note',
  [
    { name: 'val', bytes: 8, text: '42' },
    { name: 'ptr', bytes: 8, to: { local: 'a' }, via: 'shared' },
  ],
  { copiedFrom: 'a' },
);
const bSteady = value('b', 'Note', [
  { name: 'val', bytes: 8, text: '42' },
  { name: 'ptr', bytes: 8, to: { local: 'a' }, via: 'shared' },
]);

const stackMove = trace(
  'Move on stack',
  stackSource,
  [
    step(5, { main: [] }, [], 'main starts with no variables yet.'),
    step(6, { main: [aNull] }, [], 'a is placed on the stack with val = 42 and a null pointer.'),
    step(7, { main: [aSelf] }, [], 'a.ptr now stores the address of a.val inside a itself.'),
    step(
      8,
      { main: [gone(aSelf, 'moved'), bDangling] },
      [],
      'Moving a to b copies its 16 bytes to a new stack slot, but b.ptr still points at the old slot of a.',
    ),
    step(
      9,
      { main: [gone(aSelf, 'moved'), bSteady] },
      [],
      'ptr::eq compares b.ptr with &b.val without dereferencing it, and prints false.',
      'points inside b: false',
    ),
    step(
      10,
      { main: [gone(aSelf, 'moved'), gone(bSteady, 'dropped')] },
      [],
      'b goes out of scope at the end of main.',
      'points inside b: false',
    ),
  ],
  CAVEAT,
);

const pinSource = `use std::marker::PhantomPinned;
use std::pin::Pin;
struct Note {
    val: i64,
    ptr: *const i64,
    _pin: PhantomPinned,
}
fn main() {
    let mut boxed = Box::new(Note { val: 42, ptr: std::ptr::null(), _pin: PhantomPinned });
    boxed.ptr = &boxed.val;
    let p1: Pin<Box<Note>> = Box::into_pin(boxed);
    let p2 = p1;
    println!("points inside p2: {}", std::ptr::eq(p2.ptr, &p2.val));
}`;

const heapNull: Allocation = {
  id: 'A',
  state: 'live',
  cells: [
    { name: 'val', bytes: 8, text: '42' },
    { name: 'ptr', bytes: 8, text: 'null' },
  ],
};
const heapSelf: Allocation = {
  id: 'A',
  state: 'live',
  cells: [
    { name: 'val', bytes: 8, text: '42' },
    { name: 'ptr', bytes: 8, to: { alloc: 'A', cell: 0 }, via: 'shared' },
  ],
};
const boxPtr = (name: string, type: string, extra: Partial<Local> = {}): Local =>
  value(name, type, [{ name: 'ptr', bytes: 8, to: { alloc: 'A' }, via: 'owner' }], extra);

const boxed = boxPtr('boxed', 'Box<Note>');
const p1 = boxPtr('p1', 'Pin<Box<Note>>');
const p2 = boxPtr('p2', 'Pin<Box<Note>>');

const pinHeap = trace(
  'Pin on heap',
  pinSource,
  [
    step(8, { main: [] }, [], 'main starts with no variables yet.'),
    step(9, { main: [boxed] }, [heapNull], 'Box::new puts Note on the heap at allocation A. boxed owns the pointer.'),
    step(10, { main: [boxed] }, [heapSelf], 'boxed.ptr stores the address of val inside heap allocation A.'),
    step(
      11,
      { main: [gone(boxed, 'moved'), boxPtr('p1', 'Pin<Box<Note>>', { copiedFrom: 'boxed' })] },
      [heapSelf],
      'Box::into_pin wraps the Box in Pin. Allocation A stays put and cannot be moved out because Note is !Unpin.',
    ),
    step(
      12,
      { main: [gone(boxed, 'moved'), gone(p1, 'moved'), boxPtr('p2', 'Pin<Box<Note>>', { copiedFrom: 'p1' })] },
      [heapSelf],
      'Moving p1 to p2 moves only the 8-byte pointer on the stack. Note in heap allocation A stays at the same address.',
    ),
    step(
      13,
      { main: [gone(boxed, 'moved'), gone(p1, 'moved'), p2] },
      [heapSelf],
      'p2.ptr still equals &p2.val, because Note never moved.',
      'points inside p2: true',
    ),
    step(
      14,
      { main: [gone(boxed, 'moved'), gone(p1, 'moved'), gone(p2, 'dropped')] },
      [freed(heapSelf)],
      'p2 drops and frees heap allocation A.',
      'points inside p2: true',
    ),
  ],
  CAVEAT,
);

export const traces = [stackMove, pinHeap];
