import cover from '../../cover.ts';
import { aliased } from '../../../../../src/lib/trace.ts';

const copy = aliased({
  label: 'char[] b = a.clone()',
  copy: true,
  source: `char[] a = {'h', 'i'};
char[] b = a.clone();
b[0] = 'H';
System.out.println(a);`,
  output: `hi`,
  pointer: 'ref',
  letter: 2,
  caveat: cover.caveat,
  notes: [
    'The array is made on the heap. a holds a reference to it.',
    'clone makes a second array with the same letters. b refers to the new one.',
    'The change lands in the second array only.',
    'a still refers to the first array, and nothing changed there.',
  ],
});

export const traces = [{ ...cover, label: 'char[] b = a' }, copy];
