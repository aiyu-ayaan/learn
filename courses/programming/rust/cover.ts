import type { Allocation, Local, Step, Trace } from '../../../src/lib/trace.ts';

const string = (name: string, extra: Partial<Local> = {}): Local => ({
  id: name, name, type: 'String', state: 'live', ...extra,
  fields: [
    { name: 'ptr', bytes: 8, to: { alloc: 'A' }, via: 'owner' },
    { name: 'len', bytes: 8, text: '2' },
    { name: 'cap', bytes: 8, text: '2' },
  ],
});
const letters = (first: string): Allocation[] => [
  { id: 'A', state: 'live', cells: [{ bytes: 1, text: first }, { bytes: 1, text: 'i' }] },
];
const step = (line: number, locals: Local[], first: string, note: string, output?: string): Step => ({
  line, frames: [{ name: 'main', locals }], heap: letters(first), note, output,
});
const moved = string('a', { state: 'moved' });

const cover: Trace = {
  version: 1, origin: 'authored', label: 'b = a',
  source: `let a = String::from("hi");\nlet mut b = a;\nb.replace_range(..1, "H");\nprintln!("{b}");`,
  caveat: 'One square is one byte. This is an illustration: the compiler may store the three parts of a String in another order.',
  steps: [
    step(1, [string('a')], 'h', 'The letters go on the heap. a owns them, and keeps their address, length and capacity.'),
    step(2, [moved, string('b', { copiedFrom: 'a' })], 'h', 'Ownership moves to b. The letters stay where they are, and a can no longer be used.'),
    step(3, [moved, string('b')], 'H', 'b is the only owner, so the change cannot surprise anyone else.'),
    step(4, [moved, string('b')], 'H', 'Only b can be printed. Printing a would not compile.', 'Hi'),
  ],
};
export default cover;
