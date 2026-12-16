// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Pull one item through',
    code: "def double(nums):\n    for n in nums:\n        print('double', n)\n        yield n * 2\n\ndef add_one(nums):\n    for n in nums:\n        print('add', n)\n        yield n + 1\n\npipe = add_one(double([1, 2]))\nprint('got', next(pipe))",
    result: 'double 1\nadd 2\ngot 3',
    say: 'next(pipe) pulls one item from add_one, which pulls one item from double. The second item (2) is not touched yet.',
  },
  {
    name: 'yield from flattens',
    code: 'def chain_two(a, b):\n    yield from a\n    yield from b\n\nprint(list(chain_two([1, 2], [3, 4])))',
    result: '[1, 2, 3, 4]',
    say: 'yield from delegates to another iterable and yields each of its items one by one.',
  },
  {
    name: 'yield vs yield from',
    code: 'def bad_chain(a, b):\n    yield a\n    yield b\n\nprint(list(bad_chain([1, 2], [3, 4])))',
    result: '[[1, 2], [3, 4]]',
    say: 'Plain yield produces each list as a single item. yield from unpacks items from the inner iterable.',
  },
  {
    name: 'Nested flatten',
    code: 'def flatten(groups):\n    for g in groups:\n        yield from g\n\nprint(list(flatten([[1, 2], [3]])))',
    result: '[1, 2, 3]',
    say: 'A loop with yield from turns a sequence of iterables into a single flat stream.',
  },
];
