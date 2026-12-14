import type { Allocation, Local, Step, Trace } from '../../../src/lib/trace.ts';

const vector = (name: string, alloc: string): Local => ({
  id: name, name, type: 'vector', state: 'live',
  fields: [
    { name: 'begin', bytes: 8, to: { alloc }, via: 'owner' },
    { name: 'end', bytes: 8, text: '+2' },
    { name: 'cap', bytes: 8, text: '+2' },
  ],
});
const letters = (id: string, first: string, copiedFrom?: string): Allocation => ({
  id, state: 'live', copiedFrom, cells: [{ bytes: 1, text: first }, { bytes: 1, text: 'i' }],
});
const step = (line: number, locals: Local[], heap: Allocation[], note: string, output?: string): Step => ({
  line, frames: [{ name: 'main', locals }], heap, note, output,
});
const a = vector('a', 'A');
const b = vector('b', 'B');

const cover: Trace = {
  version: 1, origin: 'authored', label: 'b = a',
  source: `std::vector a{'h', 'i'};\nauto b = a;\nb[0] = 'H';\nstd::cout << a[0] << a[1];`,
  caveat: 'One square is one byte. This is an illustration: each standard library chooses how a vector stores its three parts.',
  steps: [
    step(1, [a], [letters('A', 'h')], 'The letters go on the heap. a keeps where they begin, where they end and where the space ends.'),
    step(2, [a, b], [letters('A', 'h'), letters('B', 'h', 'A')], 'The whole vector is copied. b gets its own letters in a new place.'),
    step(3, [a, b], [letters('A', 'h'), letters('B', 'H')], 'The change lands in the letters that b owns.'),
    step(4, [a, b], [letters('A', 'h'), letters('B', 'H')], 'Printing a shows the original letters. The copy was separate.', 'hi'),
  ],
};
export default cover;
