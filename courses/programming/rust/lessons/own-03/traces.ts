// Written by hand. The move has the same memory state as an Aquascope recording at lines 2 to 5.
import type { Allocation, Field, Local, Step, Trace } from '../../../../../src/lib/trace.ts';

const caveat = 'One square is one byte. This is an illustration: the compiler may store the three parts of a String in another order.';

const string = (alloc: string): Field[] => [
  { name: 'ptr', bytes: 8, to: { alloc }, via: 'owner' },
  { name: 'len', bytes: 8, text: '2' },
  { name: 'cap', bytes: 8, text: '2' },
];
const local = (name: string, alloc: string, extra: Partial<Local> = {}): Local => ({
  id: name, name, type: 'String', state: 'live', fields: string(alloc), ...extra,
});
const hi = (id: string, extra: Partial<Allocation> = {}): Allocation => ({
  id, state: 'live', cells: [{ bytes: 1, text: 'h' }, { bytes: 1, text: 'i' }], ...extra,
});
const step = (line: number, locals: Local[], heap: Allocation[], note: string, output?: string): Step => ({
  line, frames: [{ name: 'main', locals }], heap, note, output,
});
const program = (line3: string, print: string) =>
  `fn main() {\n    let s1 = String::from("hi");\n    ${line3}\n    println!("${print}");\n}`;

const start = step(1, [], [], 'main starts. It has no variables yet.');
const create = step(2, [local('s1', 'A')], [hi('A')], 'The letters h and i go on the heap. s1 keeps their address, length and capacity.');

const move: Trace = {
  version: 1, origin: 'authored', caveat, label: 'let s2 = s1',
  source: program('let s2 = s1;', '{s2}'),
  steps: [
    start,
    create,
    step(3, [local('s1', 'A', { state: 'moved' }), local('s2', 'A', { copiedFrom: 's1' })], [hi('A')],
      'The pointer, length and capacity are copied to s2. The letters stay where they are. s1 can no longer be used.'),
    step(4, [local('s1', 'A', { state: 'moved' }), local('s2', 'A')], [hi('A')],
      'println! follows the pointer in s2 and prints the letters.', 'hi'),
    step(5, [local('s1', 'A', { state: 'moved' }), local('s2', 'A', { state: 'dropped' })], [hi('A', { state: 'freed' })],
      's2 goes out of scope, so its letters are freed. s1 owns nothing, so nothing is freed twice.', 'hi'),
  ],
};

const reference: Local = {
  id: 's2', name: 's2', type: '&String', state: 'live',
  fields: [{ name: 'ptr', bytes: 8, to: { local: 's1' }, via: 'shared' }],
};
const borrow: Trace = {
  version: 1, origin: 'authored', caveat, label: 'let s2 = &s1',
  source: program('let s2 = &s1;', '{s1} {s2}'),
  steps: [
    start,
    create,
    step(3, [local('s1', 'A'), reference], [hi('A')], 's2 holds only the address of s1. s1 is still the owner.'),
    step(4, [local('s1', 'A'), reference], [hi('A')], 'Both names work. s2 reaches the letters through s1.', 'hi hi'),
    step(5, [local('s1', 'A', { state: 'dropped' }), { ...reference, state: 'dropped' }], [hi('A', { state: 'freed' })],
      's1 goes out of scope and frees the letters. A reference never frees anything.', 'hi hi'),
  ],
};

const clone: Trace = {
  version: 1, origin: 'authored', caveat, label: 'let s2 = s1.clone()',
  source: program('let s2 = s1.clone();', '{s1} {s2}'),
  steps: [
    start,
    create,
    step(3, [local('s1', 'A'), local('s2', 'B')], [hi('A'), hi('B', { copiedFrom: 'A' })],
      'clone copies the letters to a new place on the heap. Each variable owns its own copy.'),
    step(4, [local('s1', 'A'), local('s2', 'B')], [hi('A'), hi('B')], 'Both names work, because there are two separate strings.', 'hi hi'),
    step(5, [local('s1', 'A', { state: 'dropped' }), local('s2', 'B', { state: 'dropped' })],
      [hi('A', { state: 'freed' }), hi('B', { state: 'freed' })], 'Each owner frees its own letters: s2 first, then s1.', 'hi hi'),
  ],
};

export const traces = [move, borrow, clone];
