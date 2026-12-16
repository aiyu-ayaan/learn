// Results from real runs with Python 3.14.6.
import { step, trace } from '../../../rust/memory.ts';
import { name } from '../../../names.ts';
import type { Allocation, Field } from '../../../../../src/lib/trace.ts';

const caveat =
  'This is a simplified illustration. An iterator stores its target and current position; once exhausted, it stays at the end.';

const strList = (id: string, ...items: string[]): Allocation => ({
  id,
  state: 'live',
  cells: items.map((s) => ({ bytes: 8, text: `'${s}'` })),
});

const numList = (id: string, ...items: number[]): Allocation => ({
  id,
  state: 'live',
  cells: items.map((n) => ({ bytes: 8, text: String(n) })),
});

const listIter = (id: string, target: string, index: number): Allocation => {
  const cells: Field[] = [
    { name: 'target', bytes: 8, to: { alloc: target }, via: 'shared' },
    { name: 'index', bytes: 8, text: String(index) },
  ];
  return { id, state: 'live', cells };
};

const zipIter = (id: string, first: string, second: string, index: number): Allocation => {
  const cells: Field[] = [
    { name: 'first', bytes: 8, to: { alloc: first }, via: 'shared' },
    { name: 'second', bytes: 8, to: { alloc: second }, via: 'shared' },
    { name: 'index', bytes: 8, text: String(index) },
  ];
  return { id, state: 'live', cells };
};

export const traces = [
  trace(
    'One pass only',
    `names = ['ada', 'lin']
it = iter(names)
print(list(it))
print(list(it))`,
    [
      step(1, { main: [name('names', 'N')] }, [strList('N', 'ada', 'lin')], 'Create a list of two strings.'),
      step(
        2,
        { main: [name('names', 'N'), name('it', 'I')] },
        [strList('N', 'ada', 'lin'), listIter('I', 'N', 0)],
        'iter(names) creates an iterator starting at index 0.',
      ),
      step(
        3,
        { main: [name('names', 'N'), name('it', 'I')] },
        [strList('N', 'ada', 'lin'), listIter('I', 'N', 2)],
        'list(it) pulls every item until StopIteration, leaving index at 2.',
      ),
      step(
        4,
        { main: [name('names', 'N'), name('it', 'I')] },
        [strList('N', 'ada', 'lin'), listIter('I', 'N', 2)],
        'The iterator is still at the end, so the second list(it) gets StopIteration at once and returns [].',
        "['ada', 'lin']\n[]",
      ),
    ],
    caveat,
  ),
  trace(
    'iter(it) returns itself',
    `it = iter(['a', 'b'])
print(iter(it) is it)
print(next(it))`,
    [
      step(
        1,
        { main: [name('it', 'I')] },
        [strList('L', 'a', 'b'), listIter('I', 'L', 0)],
        'Create a list and an iterator pointing to it at index 0.',
      ),
      step(
        2,
        { main: [name('it', 'I')] },
        [strList('L', 'a', 'b'), listIter('I', 'L', 0)],
        'Calling iter() on an iterator returns the exact same iterator object, without resetting it.',
      ),
      step(
        3,
        { main: [name('it', 'I')] },
        [strList('L', 'a', 'b'), listIter('I', 'L', 1)],
        "next(it) pulls 'a' and moves the iterator to index 1.",
        'True\na',
      ),
    ],
    caveat,
  ),
  trace(
    'zip stops at the shortest',
    `a = [1, 2, 3]
b = ['x', 'y']
z = zip(a, b)
print(list(z))
print(list(z))`,
    [
      step(1, { main: [name('a', 'A')] }, [numList('A', 1, 2, 3)], 'Create a three-item list a.'),
      step(2, { main: [name('a', 'A'), name('b', 'B')] }, [numList('A', 1, 2, 3), strList('B', 'x', 'y')], 'Create a two-item list b.'),
      step(
        3,
        { main: [name('a', 'A'), name('b', 'B'), name('z', 'Z')] },
        [numList('A', 1, 2, 3), strList('B', 'x', 'y'), zipIter('Z', 'A', 'B', 0)],
        'zip(a, b) returns a zip iterator pointing to both lists.',
      ),
      step(
        4,
        { main: [name('a', 'A'), name('b', 'B'), name('z', 'Z')] },
        [numList('A', 1, 2, 3), strList('B', 'x', 'y'), zipIter('Z', 'A', 'B', 2)],
        'list(z) pulls pairs until b runs out at index 2.',
      ),
      step(
        5,
        { main: [name('a', 'A'), name('b', 'B'), name('z', 'Z')] },
        [numList('A', 1, 2, 3), strList('B', 'x', 'y'), zipIter('Z', 'A', 'B', 2)],
        'z is exhausted, so a second pass produces [].',
        "[(1, 'x'), (2, 'y')]\n[]",
      ),
    ],
    caveat,
  ),
];
