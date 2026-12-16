// Results from real runs with Python 3.14.6.
import { step, trace } from '../../../rust/memory.ts';
import { name } from '../../../names.ts';
import type { Allocation, Field } from '../../../../../src/lib/trace.ts';

const caveat =
  'This is a simplified illustration. A generator object holds a suspended frame with its local variables and instruction pointer.';

const genFrame = (id: string, n: number, i: number | string, status: string): Allocation => {
  const cells: Field[] = [
    { name: 'status', bytes: 8, text: status },
    { name: 'n', bytes: 8, text: String(n) },
    { name: 'i', bytes: 8, text: String(i) },
  ];
  return { id, state: 'live', cells };
};

export const traces = [
  trace(
    'A frame that pauses',
    `def count_up(n):
    i = 0
    while i < n:
        yield i
        i += 1

g = count_up(2)
print(next(g))
print(next(g))
print(next(g, 'end'))`,
    [
      step(1, { main: [] }, [], 'Define the generator function count_up. No code inside it runs yet.'),
      step(
        7,
        { main: [name('g', 'G')] },
        [genFrame('G', 2, '-', 'created')],
        'Calling count_up(2) creates a generator object paused before its first line. i is not set yet.',
      ),
      step(
        8,
        { main: [name('g', 'G')] },
        [genFrame('G', 2, 0, 'paused at yield')],
        'First next(g) runs to yield i, produces 0, and freezes the frame with i = 0.',
      ),
      step(
        9,
        { main: [name('g', 'G')] },
        [genFrame('G', 2, 1, 'paused at yield')],
        'Second next(g) resumes after yield, runs i += 1, loops, and freezes at yield i with i = 1.',
      ),
      step(
        10,
        { main: [name('g', 'G')] },
        [genFrame('G', 2, 2, 'finished')],
        'Third next(g) runs i += 1 (i = 2), exits the while loop, and finishes. next returns the default.',
        '0\n1\nend',
      ),
    ],
    caveat,
  ),
  trace(
    'Nothing runs until next',
    `def step_demo():
    print('start')
    yield 1
    print('middle')
    yield 2

g = step_demo()
print('created')
print(next(g))
print(next(g))`,
    [
      step(1, { main: [] }, [], 'Define step_demo. Because it contains yield, Python marks it as a generator function.'),
      step(
        7,
        { main: [name('g', 'G')] },
        [{ id: 'G', state: 'live', cells: [{ name: 'status', bytes: 8, text: 'created' }] }],
        "g = step_demo() creates the generator without printing 'start'.",
      ),
      step(
        8,
        { main: [name('g', 'G')] },
        [{ id: 'G', state: 'live', cells: [{ name: 'status', bytes: 8, text: 'created' }] }],
        "main prints 'created' first.",
      ),
      step(
        9,
        { main: [name('g', 'G')] },
        [{ id: 'G', state: 'live', cells: [{ name: 'status', bytes: 8, text: 'paused at yield 1' }] }],
        "First next(g) runs print('start') and pauses at yield 1.",
      ),
      step(
        10,
        { main: [name('g', 'G')] },
        [{ id: 'G', state: 'live', cells: [{ name: 'status', bytes: 8, text: 'paused at yield 2' }] }],
        "Second next(g) runs print('middle') and pauses at yield 2.",
        'created\nstart\n1\nmiddle\n2',
      ),
    ],
    caveat,
  ),
];
