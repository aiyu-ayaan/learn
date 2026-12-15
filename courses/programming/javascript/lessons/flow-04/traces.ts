import { step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const caveat = 'This is a simplified illustration. An error object also holds a stack text and more, and the engine keeps a thrown value in its own place until a catch takes it.';
const E = object('E', ["name: 'Error'", "message: 'boom'"], 8);

export const traces = [
  trace('Throw and catch', `try {
  console.log('try');
  throw new Error('boom');
} catch (e) {
  console.log('catch', e.message);
} finally {
  console.log('finally');
}
console.log('after');`, [
    step(2, { main: [] }, [], 'The try block starts to run.', 'try'),
    step(3, { main: [] }, [E], 'An error object is made and thrown. The rest of the try block is skipped. No variable holds the error yet.', 'try'),
    step(4, { main: [name('e', 'E')] }, [E], 'The catch block takes the error. e refers to it.', 'try'),
    step(5, { main: [name('e', 'E')] }, [E], 'The catch block runs.', 'try\ncatch boom'),
    step(7, { main: [] }, [E], 'The finally block runs, whether there was an error or not. e only lived in the catch block.', 'try\ncatch boom\nfinally'),
    step(9, { main: [] }, [E], 'The error was handled, so the program goes on after the try statement.', 'try\ncatch boom\nfinally\nafter'),
  ], caveat),
  trace('Unwinding', `function inner() {
  throw new Error('boom');
}
function outer() {
  try {
    inner();
    console.log('not reached');
  } finally {
    console.log('cleanup');
  }
}
try {
  outer();
} catch (e) {
  console.log('caught', e.message);
}`, [
    step(13, { main: [] }, [], 'main calls outer.'),
    step(6, { main: [], outer: [] }, [], 'outer is inside a try block. It calls inner.'),
    step(2, { main: [], outer: [], inner: [] }, [E], 'inner throws. It has no catch, so it ends at once, and its frame is removed.'),
    step(9, { main: [], outer: [] }, [E], 'The error comes back into outer. The line after inner() is skipped, but finally runs. outer has no catch, so it ends too.', 'cleanup'),
    step(15, { main: [name('e', 'E')] }, [E], 'main has a catch. It takes the error, and the frame of outer is gone.', 'cleanup\ncaught boom'),
  ], caveat),
];
