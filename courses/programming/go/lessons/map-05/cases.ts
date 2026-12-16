// Results from real runs with go1.22.2.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Sort and BinarySearch',
    title: 'Sort first, then search in O(log n)',
    code: `nums := []int{40, 10, 30, 20}
slices.Sort(nums)
i, ok := slices.BinarySearch(nums, 30)
fmt.Println(nums, i, ok)`,
    mark: ['slices.Sort(nums)', 'slices.BinarySearch(nums, 30)'],
    result: `[10 20 30 40] 2 true`,
    say: 'slices.Sort sorts nums in place. BinarySearch then finds 30 at index 2.',
  },
  {
    name: 'Equal and Contains',
    title: 'Compare slices without a loop',
    code: `a := []int{1, 2, 3}
b := []int{1, 2, 3}
fmt.Println(slices.Equal(a, b), slices.Contains(a, 2))`,
    mark: ['slices.Equal(a, b)', 'slices.Contains(a, 2)'],
    result: `true true`,
    say: 'Slices cannot use ==, so slices.Equal checks length and each item.',
  },
  {
    name: 'Clone and Delete',
    title: 'Copy a slice and drop a range',
    code: `orig := []string{"a", "b", "c", "d"}
copySlice := slices.Clone(orig)
copySlice = slices.Delete(copySlice, 1, 3)
fmt.Println(orig, copySlice)`,
    mark: ['slices.Clone(orig)', 'slices.Delete(copySlice, 1, 3)'],
    result: `[a b c d] [a d]`,
    say: 'Clone gives copySlice its own array. Delete removes indexes 1 and 2.',
  },
  {
    name: 'maps.Equal and Clone',
    title: 'Compare and copy maps',
    code: `m1 := map[string]int{"ada": 10, "bob": 20}
m2 := maps.Clone(m1)
fmt.Println(maps.Equal(m1, m2))
m2["ada"] = 99
fmt.Println(m1["ada"], m2["ada"], maps.Equal(m1, m2))`,
    mark: ['maps.Clone(m1)', 'maps.Equal(m1, m2)'],
    result: `true
10 99 false`,
    say: 'maps.Clone makes a separate map, and maps.Equal compares keys and values.',
  },
];
