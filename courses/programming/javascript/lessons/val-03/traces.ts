import cover from '../../cover.ts';
import { aliased } from '../../../../../src/lib/trace.ts';

const copy = aliased({
  label: 'const b = [...a]',
  copy: true,
  source: `const a = ['h', 'i'];
const b = [...a];
b[0] = 'H';
console.log(a);`,
  output: `[ 'h', 'i' ]`,
  pointer: 'ref',
  letter: 1,
  caveat: cover.caveat,
  notes: [
    'The array is made on the heap. a holds a reference to it.',
    '[...a] makes a new array from the items of a. b holds a reference to the new one.',
    'The change lands in the second array only.',
    'a still refers to the first array, and nothing changed there.',
  ],
});

export const traces = [{ ...cover, label: 'const b = a' }, copy];
