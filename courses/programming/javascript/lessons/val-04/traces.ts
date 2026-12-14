import { step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const caveat = 'This is a simplified illustration. A real array has a header that is not drawn.';

export const traces = [
  trace('const', `const a = [1, 2];
a.push(3);
console.log(a);`, [
    step(1, { main: [name('a', 'A')] }, [object('A', [1, 2], 2)], 'const fixes the reference in a. It will always lead to this array.'),
    step(2, { main: [name('a', 'A')] }, [object('A', [1, 2, 3], 2)], 'The array itself is not fixed. push adds a number.'),
    step(3, { main: [name('a', 'A')] }, [object('A', [1, 2, 3], 2)], 'Same reference, other contents.', '[ 1, 2, 3 ]'),
  ], caveat),
  trace('Object.freeze', `const a = Object.freeze([1, 2]);
try { a.push(3); } catch (e) { console.log(e.message); }
console.log(a);`, [
    step(1, { main: [name('a', 'A')] }, [object('A', [1, 2], 2)], 'freeze locks the array: nothing can be added, removed or replaced.'),
    step(2, { main: [name('a', 'A')] }, [object('A', [1, 2], 2)], 'push fails with an error, and the array stays as it was.', 'Cannot add property 2, object is not extensible'),
    step(3, { main: [name('a', 'A')] }, [object('A', [1, 2], 2)], 'Now the contents are fixed too.', 'Cannot add property 2, object is not extensible\n[ 1, 2 ]'),
  ], caveat),
];
