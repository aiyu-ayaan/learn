// Results from real runs with Node v26.9.0.
import { gone, step, trace, value } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const caveat = 'This is a simplified illustration. A paused generator keeps its frame and instruction pointer inside an internal generator object.';
const num = (n: string, text: string) => value(n, '', [{ bytes: 4, text }]);

export const traces = [
  trace('Pausing with yield', `function* count() {
  let n = 1;
  yield n++;
  yield n++;
}
const g = count();
console.log(g.next().value);
console.log(g.next().value);
console.log(g.next().done);`, [
    step(6, { main: [name('g', 'G')] }, [object('G', ['paused', 'at line 2'], 4)], 'Calling count() does not run its body. It returns a paused generator.'),
    step(3, { main: [name('g', 'G')], count: [num('n', '2')] }, [object('G', ['paused', 'at line 3'], 4)], 'The first g.next() runs to yield n++, sets n to 2, and pauses with 1.'),
    step(7, { main: [name('g', 'G')] }, [object('G', ['paused', 'at line 3'], 4)], 'console.log prints 1. count keeps its n = 2 while paused.', '1'),
    step(4, { main: [name('g', 'G')], count: [num('n', '3')] }, [object('G', ['paused', 'at line 4'], 4)], 'The second g.next() resumes from line 3, sets n to 3, and pauses with 2.', '1'),
    step(8, { main: [name('g', 'G')] }, [object('G', ['paused', 'at line 4'], 4)], 'console.log prints 2.', '1\n2'),
    step(9, { main: [name('g', 'G')] }, [object('G', ['closed', 'done: true'], 4)], 'The third g.next() reaches the end of count(). done is true.', '1\n2\ntrue'),
  ], caveat),
  trace('Stopping early', `function* naturals() {
  let n = 1;
  while (true) {
    yield n++;
  }
}
for (const x of naturals()) {
  console.log(x);
  if (x === 2) break;
}`, [
    step(7, { main: [name('gen', 'G')] }, [object('G', ['paused', 'at line 2'], 4)], 'for...of calls naturals(), getting a paused generator.'),
    step(4, { main: [name('gen', 'G'), num('x', '1')], naturals: [num('n', '2')] }, [object('G', ['paused', 'at line 4'], 4)], 'next() runs until yield n++, giving 1 while n becomes 2.'),
    step(8, { main: [name('gen', 'G'), num('x', '1')] }, [object('G', ['paused', 'at line 4'], 4)], 'The loop prints 1.', '1'),
    step(4, { main: [name('gen', 'G'), num('x', '2')], naturals: [num('n', '3')] }, [object('G', ['paused', 'at line 4'], 4)], 'next() resumes the while (true) loop and yields 2 while n becomes 3.', '1'),
    step(8, { main: [name('gen', 'G'), num('x', '2')] }, [object('G', ['paused', 'at line 4'], 4)], 'The loop prints 2.', '1\n2'),
    step(9, { main: [gone(name('gen', 'G')), gone(num('x', '2'))] }, [gone(object('G', ['closed'], 4))], 'break ends the loop. naturals() never runs again, so the infinite loop stops.', '1\n2'),
  ], caveat),
];
