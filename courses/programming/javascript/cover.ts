import { aliased } from '../../../src/lib/trace.ts';

export default aliased({
  source: `const a = ['h', 'i'];
const b = a;
b[0] = 'H';
console.log(a);`,
  output: `[ 'H', 'i' ]`,
  pointer: 'ref',
  letter: 1,
  caveat: 'This is a simplified illustration. Engines store arrays in several ways, and each one adds a header that is not drawn.',
  notes: [
    'The array is made on the heap. a holds a reference to it.',
    'The reference is copied to b. The array is not.',
    'The change goes through b. const stops b from being reassigned, not the array from changing.',
    'Printing a shows the change that was made through b.',
  ],
});
