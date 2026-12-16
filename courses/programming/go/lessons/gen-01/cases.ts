// Results from real runs with go1.22.2 linux/amd64.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Infer int',
    title: 'Type inference fills in T from the argument',
    code: `func first[T any](s []T) (T, bool) { ... }

v, ok := first([]int{10, 20})`,
    mark: ['first([]int{10, 20})'],
    result: `10 true`,
    say: 'The compiler sees []int, infers T = int, and returns (int, bool) without you writing [int].',
  },
  {
    name: 'Infer string',
    title: 'The same function works for string',
    code: `v, ok := first([]string{"go", "rust"})`,
    mark: ['[]string'],
    result: `go true`,
    say: 'Here T = string. first returns ("go", true) with full static types, not any.',
  },
  {
    name: 'Empty slice',
    title: 'var zero T gives the zero value of T',
    code: `v, ok := first([]int(nil))`,
    mark: ['[]int(nil)'],
    result: `0 false`,
    say: 'When len(s) == 0, var zero T produces 0 for int or "" for string.',
  },
  {
    name: 'Explicit [int]',
    title: 'You can still write the type argument',
    code: `v, ok := first[int]([]int{5})`,
    mark: ['[int]'],
    result: `5 true`,
    say: 'Writing [int] explicitly is optional when inference can tell T from the arguments.',
  },
];
