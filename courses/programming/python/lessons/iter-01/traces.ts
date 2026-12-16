// Results from real runs with Python 3.14.6.
import { step, trace } from '../../../rust/memory.ts';
import { name } from '../../../names.ts';
import type { Allocation, Field } from '../../../../../src/lib/trace.ts';

const caveat =
  'This is a simplified illustration. A list iterator holds a reference to the list and an index counter. Small numbers are drawn inside their cell.';

const list = (id: string, ...n: number[]): Allocation => ({
  id,
  state: 'live',
  cells: n.map((x) => ({ bytes: 8, text: String(x) })),
});

const listIter = (id: string, target: string, index: number): Allocation => {
  const cells: Field[] = [
    { name: 'target', bytes: 8, to: { alloc: target }, via: 'shared' },
    { name: 'index', bytes: 8, text: String(index) },
  ];
  return { id, state: 'live', cells };
};

export const traces = [
  trace(
    'Stepping with next',
    `nums = [10, 20]
it = iter(nums)
print(next(it))
print(next(it))
print(next(it, 'done'))`,
    [
      step(1, { main: [name('nums', 'L')] }, [list('L', 10, 20)], 'Create a list with two numbers.'),
      step(
        2,
        { main: [name('nums', 'L'), name('it', 'I')] },
        [list('L', 10, 20), listIter('I', 'L', 0)],
        'iter(nums) creates an iterator pointing to the list at index 0.',
      ),
      step(
        3,
        { main: [name('nums', 'L'), name('it', 'I')] },
        [list('L', 10, 20), listIter('I', 'L', 1)],
        'next(it) reads index 0 (10) and advances the iterator to index 1.',
      ),
      step(
        4,
        { main: [name('nums', 'L'), name('it', 'I')] },
        [list('L', 10, 20), listIter('I', 'L', 2)],
        'next(it) reads index 1 (20) and advances the iterator to index 2.',
      ),
      step(
        5,
        { main: [name('nums', 'L'), name('it', 'I')] },
        [list('L', 10, 20), listIter('I', 'L', 2)],
        'Index 2 is past the end, so next returns the default value instead of raising StopIteration.',
        '10\n20\ndone',
      ),
    ],
    caveat,
  ),
  trace(
    'List changed before next',
    `nums = [10, 20]
it = iter(nums)
nums[0] = 99
print(next(it))`,
    [
      step(1, { main: [name('nums', 'L')] }, [list('L', 10, 20)], 'Create a list with two numbers.'),
      step(
        2,
        { main: [name('nums', 'L'), name('it', 'I')] },
        [list('L', 10, 20), listIter('I', 'L', 0)],
        'iter(nums) does not copy the list; it stores a reference to it.',
      ),
      step(
        3,
        { main: [name('nums', 'L'), name('it', 'I')] },
        [list('L', 99, 20), listIter('I', 'L', 0)],
        'Changing nums[0] updates the shared list in place.',
      ),
      step(
        4,
        { main: [name('nums', 'L'), name('it', 'I')] },
        [list('L', 99, 20), listIter('I', 'L', 1)],
        'next(it) reads index 0 from the list and sees 99.',
        '99',
      ),
    ],
    caveat,
  ),
  trace(
    'Two iterators, one list',
    `nums = [10, 20]
a = iter(nums)
b = iter(nums)
print(next(a), next(a), next(b))`,
    [
      step(1, { main: [name('nums', 'L')] }, [list('L', 10, 20)], 'Create a list with two numbers.'),
      step(
        2,
        { main: [name('nums', 'L'), name('a', 'A')] },
        [list('L', 10, 20), listIter('A', 'L', 0)],
        'a is an iterator starting at index 0.',
      ),
      step(
        3,
        { main: [name('nums', 'L'), name('a', 'A'), name('b', 'B')] },
        [list('L', 10, 20), listIter('A', 'L', 0), listIter('B', 'L', 0)],
        'b is a second iterator with its own index, also starting at 0.',
      ),
      step(
        4,
        { main: [name('nums', 'L'), name('a', 'A'), name('b', 'B')] },
        [list('L', 10, 20), listIter('A', 'L', 2), listIter('B', 'L', 1)],
        'a advances twice while b advances once, each tracking its own position.',
        '10 20 10',
      ),
    ],
    caveat,
  ),
];
