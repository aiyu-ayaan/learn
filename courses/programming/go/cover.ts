import { aliased } from '../../../src/lib/trace.ts';

export default aliased({
  source: `a := []byte{'h', 'i'}
b := a
b[0] = 'H'
fmt.Println(string(a))`,
  output: `Hi`,
  pointer: 'ptr',
  letter: 1,
  rest: [{ name: 'len', bytes: 8, text: '2' }, { name: 'cap', bytes: 8, text: '2' }],
  caveat: 'One square is one byte. This is an illustration: Go may keep a small array on the stack when nothing outside the function needs it.',
  notes: [
    'A slice has three parts: an address, a length and a capacity. The letters are in an array elsewhere.',
    'The three parts are copied to b. Both slices point at the same letters.',
    'The change goes through b and lands in the shared array.',
    'Printing a shows the change that was made through b.',
  ],
});
