import { step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';
import type { Allocation, Local } from '../../../../../src/lib/trace.ts';

const nothing: Local = { id: 's', name: 's', type: '', state: 'live', fields: [{ name: 'ref', bytes: 8, text: 'null' }] };
const names = (first: 'null' | 'S'): Allocation => ({
  id: 'A', state: 'live',
  cells: [first === 'S' ? { bytes: 8, to: { alloc: 'S' }, via: 'shared' } : { bytes: 8, text: 'null' }, { bytes: 8, text: 'null' }],
});
const Ada = object('S', ['A', 'd', 'a'], 2);
const caveat = 'One square is one byte. This is an illustration: the header of an object is not drawn, a letter takes 2 bytes here, and a reference may take 4 bytes in the JVM.';

export const traces = [
  trace('Array of names', `String[] names = new String[2];
names[0] = "Ada";
System.out.println(names[1] == null);
System.out.println(names[0].length());`, [
    step(1, { main: [name('names', 'A')] }, [names('null')], 'An array of two reference slots. A new array fills them with null.'),
    step(2, { main: [name('names', 'A')] }, [names('S'), Ada], 'Slot 0 now leads to a String. Slot 1 still holds null.'),
    step(3, { main: [name('names', 'A')] }, [names('S'), Ada], 'Slot 1 holds null, so the test is true.', 'true'),
    step(4, { main: [name('names', 'A')] }, [names('S'), Ada], 'Slot 0 leads to a String, so length() has an object to ask.', 'true\n3'),
  ], caveat),
  trace('A test first', `String s = null;
if (s != null) {
    System.out.println(s.length());
} else {
    System.out.println("no text");
}`, [
    step(1, { main: [nothing] }, [], 's is a reference slot. It holds null: no object.'),
    step(2, { main: [nothing] }, [], 'The test s != null is false.'),
    step(5, { main: [nothing] }, [], 'So the else branch runs, and s.length() is never called.', 'no text'),
  ], caveat),
];
