// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'chain',
    code: "from itertools import chain\n\nprint(list(chain([1, 2], (3, 4), 'ab')))",
    result: "[1, 2, 3, 4, 'a', 'b']",
    say: 'chain() walks through each iterable in order without copying them into a combined list first.',
  },
  {
    name: 'islice and count',
    code: 'from itertools import count, islice\n\nprint(list(islice(count(10), 4)))',
    result: '[10, 11, 12, 13]',
    say: 'count(10) yields 10, 11, 12, ... forever. islice(..., 4) takes the first 4 items lazily and stops.',
  },
  {
    name: 'islice with start, stop, step',
    code: 'from itertools import islice\n\nprint(list(islice(range(10), 2, 6, 2)))',
    result: '[2, 4]',
    say: 'islice(it, start, stop, step) works like slicing on any iterator, without building a list.',
  },
  {
    name: 'groupby (unsorted)',
    code: "from itertools import groupby\n\nitems = ['a', 'b', 'a']\nprint([(k, list(g)) for k, g in groupby(items)])",
    result: "[('a', ['a']), ('b', ['b']), ('a', ['a'])]",
    say: 'groupby() only merges consecutive equal keys. A later "a" starts a brand-new group.',
  },
  {
    name: 'groupby (sorted)',
    code: "from itertools import groupby\n\nitems = ['a', 'b', 'a']\nprint([(k, list(g)) for k, g in groupby(sorted(items))])",
    result: "[('a', ['a', 'a']), ('b', ['b'])]",
    say: 'Sorting first puts equal keys next to each other so groupby() collects them into one group.',
  },
  {
    name: 'product',
    code: "from itertools import product\n\nprint(list(product([1, 2], ['a', 'b'])))",
    result: "[(1, 'a'), (1, 'b'), (2, 'a'), (2, 'b')]",
    say: 'product() yields every pair from the inputs, replacing nested for loops.',
  },
];
