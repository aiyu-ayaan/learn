// Results from real runs with javac 21.0.13.1.
import { int as number, step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const int = (n: string, v: number, extra = {}) => number(n, v, { type: 'int', ...extra });
const caveat = 'One square is one byte. This is an illustration: the header of an object is not drawn, and a reference may take 4 bytes in the JVM.';

export const traces = [
  trace('Capture a value', `int count = 3;
Runnable show = () -> System.out.println(count);
show.run();`, [
    step(1, { main: [int('count', 3)] }, [], 'count is a primitive slot on the stack holding 3.'),
    step(2, { main: [int('count', 3), name('show', 'L')] }, [object('L', ['count: 3'], 4)], 'The lambda object on the heap copies the 3 from count.'),
    step(3, { main: [int('count', 3), name('show', 'L')] }, [object('L', ['count: 3'], 4)], 'show.run() reads the copied 3 from the lambda object.', '3'),
  ], caveat),
  trace('Capture a reference', `int[] box = { 3 };
Runnable show = () -> System.out.println(box[0]);
box[0] = 4;
show.run();`, [
    step(1, { main: [name('box', 'A')] }, [object('A', ['3'], 4)], 'box holds a reference to the array on the heap.'),
    step(2, { main: [name('box', 'A'), name('show', 'L')] }, [object('A', ['3'], 4), object('L', ['box -> A'], 4)], 'The lambda copies the reference in box, not the array.'),
    step(3, { main: [name('box', 'A'), name('show', 'L')] }, [object('A', ['4'], 4), object('L', ['box -> A'], 4)], 'box[0] = 4 changes the array on the heap. The reference in box did not change.'),
    step(4, { main: [name('box', 'A'), name('show', 'L')] }, [object('A', ['4'], 4), object('L', ['box -> A'], 4)], 'show.run() follows the captured reference to the changed array.', '4'),
  ], caveat),
];
