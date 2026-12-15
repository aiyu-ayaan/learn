import { step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';
import type { Allocation } from '../../../../../src/lib/trace.ts';

const ints = (id: string, ...n: number[]) => object(id, n, 4);
const slots = (id: string, ...to: (string | null)[]): Allocation => ({
  id, state: 'live',
  cells: to.map((t) => (t ? { bytes: 8, to: { alloc: t }, via: 'shared' as const } : { bytes: 8, text: 'null' })),
});
const caveat = 'One square is one byte. This is an illustration: the header of an array, which holds its length, is not drawn, and a reference may take 4 bytes in the JVM.';
const hi = object('S', ['h', 'i'], 2);

export const traces = [
  trace('Defaults', `int[] nums = new int[3];
String[] words = new String[2];
words[0] = "hi";
System.out.println(nums[2] + " " + words[1] + " " + nums.length);`, [
    step(1, { main: [name('nums', 'N')] }, [ints('N', 0, 0, 0)], 'new int[3] makes three int slots, all 0. The length is fixed from now on.'),
    step(2, { main: [name('nums', 'N'), name('words', 'W')] }, [ints('N', 0, 0, 0), slots('W', null, null)], 'new String[2] makes two reference slots, and no Strings. Each slot holds null.'),
    step(3, { main: [name('nums', 'N'), name('words', 'W')] }, [ints('N', 0, 0, 0), slots('W', 'S', null), hi], 'Slot 0 leads to a String. Slot 1 is still null.'),
    step(4, { main: [name('nums', 'N'), name('words', 'W')] }, [ints('N', 0, 0, 0), slots('W', 'S', null), hi], 'An int slot starts at 0, a reference slot at null, and length is 3.', '0 null 3'),
  ], caveat),
  trace('An array of arrays', `int[][] grid = new int[2][2];
int[] row = grid[0];
row[1] = 5;
System.out.println(grid[0][1]);`, [
    step(1, { main: [name('grid', 'G')] }, [slots('G', 'R0', 'R1'), ints('R0', 0, 0), ints('R1', 0, 0)], 'A two-dimensional array is an array of references to arrays. Here there are three arrays.'),
    step(2, { main: [name('grid', 'G'), name('row', 'R0', { copiedFrom: 'grid' })] }, [slots('G', 'R0', 'R1'), ints('R0', 0, 0), ints('R1', 0, 0)], 'row gets a copy of grid[0]: a reference to the first inner array.'),
    step(3, { main: [name('grid', 'G'), name('row', 'R0')] }, [slots('G', 'R0', 'R1'), ints('R0', 0, 5), ints('R1', 0, 0)], 'The 5 is written into the inner array, which grid also leads to.'),
    step(4, { main: [name('grid', 'G'), name('row', 'R0')] }, [slots('G', 'R0', 'R1'), ints('R0', 0, 5), ints('R1', 0, 0)], 'grid[0][1] reads the same slot.', '5'),
  ], caveat),
];
