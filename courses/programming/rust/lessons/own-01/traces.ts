import type { Allocation, Local, Step, Trace } from '../../../../../src/lib/trace.ts';

const s = (alloc: string, len: string, cap: string): Local => ({
  id: 's', name: 's', type: 'String', state: 'live',
  fields: [
    { name: 'ptr', bytes: 8, to: { alloc }, via: 'owner' },
    { name: 'len', bytes: 8, text: len },
    { name: 'cap', bytes: 8, text: cap },
  ],
});
const letters = (id: string, text: string, extra: Partial<Allocation> = {}): Allocation => ({
  id, state: 'live', cells: [...text].map((c) => ({ bytes: 1, text: c === ' ' ? '\u2423' : c })), ...extra,
});
const step = (line: number, locals: Local[], heap: Allocation[], note: string, output?: string): Step => ({
  line, frames: [{ name: 'main', locals }], heap, note, output,
});
const old = letters('A', 'hi', { state: 'freed' });

export const traces: Trace[] = [{
  version: 1, origin: 'authored', label: 'push_str',
  caveat: 'One square is one byte, and \u2423 is a space. This is an illustration with the real sizes printed by Rust 1.100.1. The compiler may store the three parts in another order, and growing may reuse the same place.',
  source: `fn main() {
    let mut s = String::from("hi");
    s.push_str(" there");
    println!("{s}");
}`,
  steps: [
    step(1, [], [], 'main starts with an empty frame.'),
    step(2, [s('A', '2', '2')], [letters('A', 'hi')], 'The two letters are on the heap. s is 24 bytes on the stack: an address, a length and a capacity.'),
    step(3, [s('B', '8', '8')], [old, letters('B', 'hi there', { copiedFrom: 'A' })],
      'Six more bytes do not fit in a capacity of 2. Rust asks for a larger piece, copies the letters, and frees the old one.'),
    step(4, [s('B', '8', '8')], [old, letters('B', 'hi there')], 'println! starts at ptr and reads len bytes.', 'hi there'),
    step(5, [{ ...s('B', '8', '8'), state: 'dropped' }], [old, letters('B', 'hi there', { state: 'freed' })], 's ends, and its letters are freed.', 'hi there'),
  ],
}];
