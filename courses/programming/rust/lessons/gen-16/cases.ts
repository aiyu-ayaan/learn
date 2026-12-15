// Results from real runs with rustc 1.100.1.
import type { Case } from '../../../Cases.svelte';

const sum = 'fn sum<const N: usize>(values: [i32; N]) -> i32 {\n    let mut total = 0;\n    for v in values {\n        total += v;\n    }\n    total\n}\n\n';
export const cases: Case[] = [
  { name: 'sum([1, 2, 3])', code: `${sum}sum([1, 2, 3])`, mark: ['const N: usize'], title: 'N = 3', result: '6', say: 'The array has 3 elements, so the compiler sets N to 3. The type of the argument is [i32; 3].' },
  { name: 'sum([10; 5])', code: `${sum}sum([10; 5])`, mark: ['const N: usize'], title: 'N = 5', result: '50', say: '[10; 5] is five tens. A second copy of sum is made for N = 5, as for any generic.' },
  { name: 'Grid<3, 2>', code: 'struct Grid<const W: usize, const H: usize> {\n    cells: [[u8; W]; H],\n}\n\nlet g: Grid<3, 2> = Grid::new();\nprintln!("{} {:?}", g.size(), g.cells);', mark: ['Grid<3, 2>'], title: 'W = 3, H = 2', result: '6 [[0, 0, 0], [0, 0, 0]]', say: 'The size is part of the type. A Grid<3, 2> takes exactly 6 bytes, with no pointer and nothing on the heap.' },
  { name: '[u8; _]', code: 'let row: [u8; _] = [1, 2, 3, 4];\nprintln!("{}", row.len());', mark: ['_'], title: 'Inferred: 4', result: '4', say: 'You may write _ for a length the compiler can count. Here it counts four elements.' },
];
