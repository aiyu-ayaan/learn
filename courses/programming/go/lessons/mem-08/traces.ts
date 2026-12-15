import { step, trace, value } from '../../../rust/memory.ts';

const caveat = 'One square is one byte, on a 64-bit computer. This is an illustration: Go may keep a small array on the stack when nothing outside the function needs it.';
const slice = (name: string, alloc: string, len: number, cap: number) => value(name, '[]int', [
  { name: 'ptr', bytes: 8, to: { alloc }, via: 'shared' },
  { name: 'len', bytes: 8, text: String(len) },
  { name: 'cap', bytes: 8, text: String(cap) },
]);
const array = (id: string, items: (string | undefined)[], extra = {}) => ({ id, state: 'live' as const, cells: items.map((text) => ({ bytes: 8, text })), ...extra });
const int = (n: string, text: string) => value(n, 'int', [{ bytes: 8, text }]);
const four = (...t: string[]) => array('A', t);

export const traces = [
  trace('b := a[:2]', `a := []int{1, 2, 3, 4}
b := a[:2]
b = append(b, 9)
fmt.Println(a, b)`, [
    step(1, { main: [slice('a', 'A', 4, 4)] }, [four('1', '2', '3', '4')], 'a has 4 items in one array.'),
    step(2, { main: [slice('a', 'A', 4, 4), slice('b', 'A', 2, 4)] }, [four('1', '2', '3', '4')], 'b shows the first 2 items. Its capacity is 4, because the array goes on behind it.'),
    step(3, { main: [slice('a', 'A', 4, 4), slice('b', 'A', 3, 4)] }, [four('1', '2', '9', '4')], 'There is room, so append writes 9 into the array, over the 3 that a still shows.'),
    step(4, { main: [slice('a', 'A', 4, 4), slice('b', 'A', 3, 4)] }, [four('1', '2', '9', '4')], 'a has changed, and nobody wrote to a.', '[1 2 9 4] [1 2 9]'),
  ], caveat),
  trace('b := a[:2:2]', `a := []int{1, 2, 3, 4}
b := a[:2:2]
b = append(b, 9)
fmt.Println(a, b)`, [
    step(1, { main: [slice('a', 'A', 4, 4)] }, [four('1', '2', '3', '4')], 'a has 4 items in one array.'),
    step(2, { main: [slice('a', 'A', 4, 4), slice('b', 'A', 2, 2)] }, [four('1', '2', '3', '4')], 'The third number in a[:2:2] is the limit of the capacity. b has length 2 and capacity 2.'),
    step(3, { main: [slice('a', 'A', 4, 4), slice('b', 'B', 3, 4)] }, [four('1', '2', '3', '4'), array('B', ['1', '2', '9', undefined], { copiedFrom: 'A' })], 'b has no room, so append makes a new array. It copies the 2 items there, and adds 9.'),
    step(4, { main: [slice('a', 'A', 4, 4), slice('b', 'B', 3, 4)] }, [four('1', '2', '3', '4'), array('B', ['1', '2', '9', undefined])], 'a is as it was.', '[1 2 3 4] [1 2 9]'),
  ], caveat),
  trace('copy', `a := []int{1, 2, 3, 4}
b := make([]int, 2)
n := copy(b, a)
b[0] = 99
fmt.Println(n, a, b)`, [
    step(1, { main: [slice('a', 'A', 4, 4)] }, [four('1', '2', '3', '4')], 'a has 4 items.'),
    step(2, { main: [slice('a', 'A', 4, 4), slice('b', 'B', 2, 2)] }, [four('1', '2', '3', '4'), array('B', ['0', '0'])], 'make gives b its own array of 2 zeros.'),
    step(3, { main: [slice('a', 'A', 4, 4), slice('b', 'B', 2, 2), int('n', '2')] }, [four('1', '2', '3', '4'), array('B', ['1', '2'], { copiedFrom: 'A' })], 'copy puts items of a into b, as many as fit: 2. It gives back that number.'),
    step(4, { main: [slice('a', 'A', 4, 4), slice('b', 'B', 2, 2), int('n', '2')] }, [four('1', '2', '3', '4'), array('B', ['99', '2'])], 'b has its own items, so a does not see the change.'),
    step(5, { main: [slice('a', 'A', 4, 4), slice('b', 'B', 2, 2), int('n', '2')] }, [four('1', '2', '3', '4'), array('B', ['99', '2'])], 'The link is cut.', '2 [1 2 3 4] [99 2]'),
  ], caveat),
];
