// Results from real runs with rustc 1.100.1, with let v = vec![1, 2, 3, 4]; and .collect() into a Vec.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: 'map', code: 'v.iter().map(|x| x * 10)', mark: ['map'], title: 'Change each item', result: '[10, 20, 30, 40]', say: 'One item in, one item out. The closure gets a &i32 and returns a new value.' },
  { name: 'filter', code: 'v.iter().filter(|x| **x % 2 == 0)', mark: ['filter', '**x'], title: 'Keep some items', result: '[2, 4]', say: 'The closure gets a reference to each item, here a &&i32, and returns a bool. The items themselves pass through unchanged.' },
  { name: 'zip', code: 'v.iter().zip("abc".chars())', mark: ['zip'], title: 'Walk two at once', result: "[(1, 'a'), (2, 'b'), (3, 'c')]", say: 'zip makes pairs and stops when the shorter side ends. The 4 has no partner.' },
  { name: 'flat_map', code: 'v.iter().flat_map(|&x| vec![x; x as usize]).take(6)', mark: ['flat_map', 'take(6)'], title: 'One item, many out', result: '[1, 2, 2, 3, 3, 3]', say: 'The closure returns something iterable, and its items come out one by one. take(6) stops after six, so the four 4s are never made.' },
  { name: 'windows', code: 'v.windows(2).map(|w| w[1] - w[0])', mark: ['windows(2)'], title: 'Overlapping slices', result: '[1, 1, 1]', say: 'windows is a method of slices. Each item is a slice of 2 neighbours: [1, 2], [2, 3], [3, 4].' },
  { name: 'enumerate, skip', code: 'v.iter().enumerate().skip(2)', mark: ['enumerate()', 'skip(2)'], title: 'Positions', result: '[(2, 3), (3, 4)]', say: 'enumerate pairs each item with its position. skip(2) then drops the first two pairs; the positions stay as they were.' },
  { name: 'rev, chain', code: 'v.iter().copied().rev().chain([0, 0])', mark: ['copied()', 'rev()', 'chain'], title: 'Order and joining', result: '[4, 3, 2, 1, 0, 0]', say: 'copied turns &i32 into i32. rev walks backwards, and chain continues with a second iterator.' },
  { name: 'take_while', code: 'v.iter().map(|x| x * x).take_while(|x| *x < 10)', mark: ['take_while'], title: 'Stop at the first miss', result: '[1, 4, 9]', say: 'take_while stops for good at 16. filter would have gone on looking.' },
];
