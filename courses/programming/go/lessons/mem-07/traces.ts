import cover from '../../cover.ts';
import { aliased } from '../../../../../src/lib/trace.ts';

const copy = aliased({
  label: 'b := slices.Clone(a)',
  copy: true,
  source: `a := []byte{'h', 'i'}
b := slices.Clone(a)
b[0] = 'H'
fmt.Println(string(a))`,
  output: `hi`,
  pointer: 'ptr',
  letter: 1,
  rest: [{ name: 'len', bytes: 8, text: '2' }, { name: 'cap', bytes: 8, text: '2' }],
  caveat: cover.caveat,
  notes: [
    'A slice has three parts: an address, a length and a capacity. The letters are in an array elsewhere.',
    'slices.Clone makes a second array and a slice that points at it. The capacity of the new slice may be larger.',
    'The change lands in the second array only.',
    'a still points at the first array, and nothing changed there.',
  ],
});

export const traces = [{ ...cover, label: 'b := a' }, copy];
