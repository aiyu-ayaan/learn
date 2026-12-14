import cover from '../../cover.ts';
import { aliased } from '../../../../../src/lib/trace.ts';

const copy = aliased({
  label: 'b = a.copy()',
  copy: true,
  source: `a = ['h', 'i']
b = a.copy()
b[0] = 'H'
print(a)`,
  output: `['h', 'i']`,
  pointer: 'ref',
  letter: 1,
  caveat: cover.caveat,
  notes: [
    'The list is made on the heap. a refers to it.',
    'copy makes a second list with the same items. b refers to the new one.',
    'The change lands in the second list only.',
    'a still refers to the first list, and nothing changed there.',
  ],
});

export const traces = [{ ...cover, label: 'b = a' }, copy];
