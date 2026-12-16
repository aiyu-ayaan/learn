// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'List vs generator',
    code: 'print(type([x * x for x in range(4)]), type((x * x for x in range(4))))',
    result: "<class 'list'> <class 'generator'>",
    say: 'Square brackets build a list in memory right away. Round brackets build a generator that computes one item at a time.',
  },
  {
    name: 'Memory size',
    code: 'import sys\nprint(sys.getsizeof([x for x in range(10_000)]), sys.getsizeof((x for x in range(10_000))))',
    result: '85176 200',
    say: 'The list of 10,000 references takes 85,176 bytes. The generator object takes 200 bytes regardless of how many items it will yield.',
  },
  {
    name: 'No double parentheses',
    code: 'print(sum(x * x for x in range(4)))',
    result: '14',
    say: 'When a generator expression is the only argument to a function like sum(), any(), or max(), you can omit the extra parentheses.',
  },
  {
    name: 'Stops early',
    code: "def check(x):\n    print('check', x)\n    return x > 2\n\nprint(any(check(x) for x in [1, 2, 3, 4]))",
    result: 'check 1\ncheck 2\ncheck 3\nTrue',
    say: 'any() pulls values from the generator one by one and stops as soon as check(3) returns True. 4 is never checked.',
  },
  {
    name: 'Single pass',
    code: 'g = (x + 1 for x in [10, 20])\nprint(sum(g), sum(g))',
    result: '32 0',
    say: 'A generator expression is a generator, so it runs out after one pass. The second sum(g) gets StopIteration at once and returns 0.',
  },
];
