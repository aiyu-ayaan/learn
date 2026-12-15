import { step, trace, value } from '../../../rust/memory.ts';

const caveat = 'One square is one byte, on a 64-bit computer. This is an illustration: Go may keep a small array on the stack when nothing outside the function needs it.';
const slice = (name: string, cell: number, len: number, cap: number) => value(name, '[]int', [
  { name: 'ptr', bytes: 8, to: { alloc: 'A', cell }, via: 'shared' },
  { name: 'len', bytes: 8, text: String(len) },
  { name: 'cap', bytes: 8, text: String(cap) },
]);
const array = (...items: string[]) => ({ id: 'A', state: 'live' as const, cells: items.map((text) => ({ bytes: 8, text })) });
const five = array('10', '20', '30', '40', '50');

export const traces = [
  trace('A slice of a slice', `nums := []int{10, 20, 30, 40, 50}
s := nums[1:3]
fmt.Println(s, len(s), cap(s))`, [
    step(1, { main: [slice('nums', 0, 5, 5)] }, [five], 'A slice is three parts: the address of its first item, a length and a capacity. The five numbers are in an array on the heap.'),
    step(2, { main: [slice('nums', 0, 5, 5), slice('s', 1, 2, 4)] }, [five], 'nums[1:3] makes no new array. s starts at item 1 and has length 2. Its capacity runs to the end of the array: 4.'),
    step(3, { main: [slice('nums', 0, 5, 5), slice('s', 1, 2, 4)] }, [five], 'Println shows only the first two items from s. The capacity is room that is reserved.', '[20 30] 2 4'),
  ], caveat),
  trace('Reslice up to the capacity', `nums := []int{10, 20, 30, 40, 50}
s := nums[1:3]
s = s[:4]
fmt.Println(s, len(s), cap(s))`, [
    step(1, { main: [slice('nums', 0, 5, 5)] }, [five], 'A slice and its array.'),
    step(2, { main: [slice('nums', 0, 5, 5), slice('s', 1, 2, 4)] }, [five], 's starts at item 1, with length 2 and capacity 4.'),
    step(3, { main: [slice('nums', 0, 5, 5), slice('s', 1, 4, 4)] }, [five], 's[:4] makes the length 4. The array is the same, so the items 40 and 50 appear. A length may grow up to the capacity.'),
    step(4, { main: [slice('nums', 0, 5, 5), slice('s', 1, 4, 4)] }, [five], 'Length and capacity are 4 now.', '[20 30 40 50] 4 4'),
  ], caveat),
  trace('make with a capacity', `t := make([]int, 2, 5)
fmt.Println(t, len(t), cap(t), t[:5])`, [
    step(1, { main: [slice('t', 0, 2, 5)] }, [array('0', '0', '0', '0', '0')], 'make reserves an array of 5 and fills it with zero values. t sees the first 2.'),
    step(2, { main: [slice('t', 0, 2, 5)] }, [array('0', '0', '0', '0', '0')], 'Println shows the 2 items in the length. t[:5] shows all 5.', '[0 0] 2 5 [0 0 0 0 0]'),
  ], caveat),
];
