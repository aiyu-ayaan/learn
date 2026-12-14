import { aliased } from '../../../src/lib/trace.ts';

export default aliased({
  source: `char[] a = {'h', 'i'};
char[] b = a;
b[0] = 'H';
System.out.println(a);`,
  output: `Hi`,
  pointer: 'ref',
  letter: 2,
  caveat: 'One square is one byte, and a Java char takes two. This is an illustration: the array header is not drawn, and a reference is often stored in 4 bytes.',
  notes: [
    'The array is made on the heap. a holds a reference to it.',
    'The reference is copied to b. The array is not.',
    'The change goes through b, but there is only one array.',
    'Printing a shows the change that was made through b.',
  ],
});
