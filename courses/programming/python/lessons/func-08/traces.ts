// Results from real runs with Python 3.14.6.
import { step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';
import type { Local } from '../../../../../src/lib/trace.ts';

const caveat = 'This is a simplified illustration. Each active recursive call keeps its own stack frame until it hits the base case and returns.';
const val = (id: string, label: string, text: string | number): Local => ({
  id,
  name: label,
  type: '',
  state: 'live',
  fields: [{ bytes: 8, text: String(text) }],
});

export const traces = [
  trace('Frames pile up', `def fact(n):
    if n == 0:
        return 1
    return n * fact(n - 1)

print(fact(3))`, [
    step(6, { main: [] }, [], 'main calls fact(3).'),
    step(4, { main: [], 'fact(3)': [val('f3.n', 'n', 3)] }, [], 'fact(3) needs fact(2), so its frame waits on the stack.'),
    step(4, { main: [], 'fact(3)': [val('f3.n', 'n', 3)], 'fact(2)': [val('f2.n', 'n', 2)] }, [], 'fact(2) needs fact(1), adding another frame.'),
    step(4, { main: [], 'fact(3)': [val('f3.n', 'n', 3)], 'fact(2)': [val('f2.n', 'n', 2)], 'fact(1)': [val('f1.n', 'n', 1)] }, [], 'fact(1) needs fact(0). Four frames are waiting.'),
    step(3, { main: [], 'fact(3)': [val('f3.n', 'n', 3)], 'fact(2)': [val('f2.n', 'n', 2)], 'fact(1)': [val('f1.n', 'n', 1)], 'fact(0)': [val('f0.n', 'n', 0)] }, [], 'Base case: fact(0) returns 1.'),
    step(4, { main: [], 'fact(3)': [val('f3.n', 'n', 3)], 'fact(2)': [val('f2.n', 'n', 2)], 'fact(1)': [val('f1.n', 'n', 1)] }, [], 'fact(1) receives 1 and returns 1 * 1 = 1.'),
    step(4, { main: [], 'fact(3)': [val('f3.n', 'n', 3)], 'fact(2)': [val('f2.n', 'n', 2)] }, [], 'fact(2) receives 1 and returns 2 * 1 = 2.'),
    step(4, { main: [], 'fact(3)': [val('f3.n', 'n', 3)] }, [], 'fact(3) receives 2 and returns 3 * 2 = 6.'),
    step(6, { main: [] }, [], 'All recursive frames are gone. main prints 6.', '6'),
  ], caveat),
  trace('Memoisation with @cache', `import functools

@functools.cache
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(3))`, [
    step(9, { main: [name('cache', 'C')] }, [object('C', ['empty'], 3)], 'main calls fib(3). The cache starts empty.'),
    step(7, { main: [name('cache', 'C')], 'fib(3)': [val('c3.n', 'n', 3)] }, [object('C', ['empty'], 3)], 'fib(3) is not cached. It calls fib(2) first.'),
    step(7, { main: [name('cache', 'C')], 'fib(3)': [val('c3.n', 'n', 3)], 'fib(2)': [val('c2.n', 'n', 2)] }, [object('C', ['empty'], 3)], 'fib(2) calls fib(1) and fib(0), storing their results.'),
    step(7, { main: [name('cache', 'C')], 'fib(3)': [val('c3.n', 'n', 3)] }, [object('C', ['0:0', '1:1', '2:1'], 3)], 'fib(2) returns 1 and saves 2:1. Next, fib(3) calls fib(1).'),
    step(7, { main: [name('cache', 'C')], 'fib(3)': [val('c3.n', 'n', 3)] }, [object('C', ['0:0', '1:1', '2:1'], 3)], 'fib(1) is already in the cache, so 1 is returned immediately.'),
    step(9, { main: [name('cache', 'C')] }, [object('C', ['0:0', '1:1', '2:1', '3:2'], 3)], 'fib(3) saves 3:2 and returns 2 to main.', '2'),
  ], caveat),
];
