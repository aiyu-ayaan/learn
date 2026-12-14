import { aliased } from '../../../src/lib/trace.ts';

export default aliased({
  source: `a = ['h', 'i']
b = a
b[0] = 'H'
print(a)`,
  output: `['H', 'i']`,
  pointer: 'ref',
  letter: 1,
  caveat: 'This is a simplified illustration. A real Python list stores references to its letters, and the list object has a header that is not drawn.',
  notes: [
    'The list is made on the heap. a is a name that refers to it.',
    'b becomes a second name for the same list. Nothing in the list is copied.',
    'The change goes through b, but there is only one list.',
    'Printing a shows the change that was made through b.',
  ],
});
