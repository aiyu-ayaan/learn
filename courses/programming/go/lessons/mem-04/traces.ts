import { step, trace, value } from '../../../rust/memory.ts';

const caveat = 'One square is one byte, on a 64-bit computer. This is an illustration: Go passes many arguments in the processor, and the compiler may keep a small array there.';
const arr = (name: string, a: string, b: string, c: string, extra = {}) => value(name, '[3]int', [a, b, c].map((text, i) => ({ name: String(i), bytes: 8, text })), extra);
const ptr = (name: string, extra = {}) => value(name, '*[3]int', [{ name: 'ptr', bytes: 8, to: { local: 'nums' }, via: 'shared' }], extra);

export const traces = [
  trace('Pass an array', `func zero(a [3]int) {
	a[0] = 0
}

func main() {
	nums := [3]int{1, 2, 3}
	zero(nums)
	fmt.Println(nums)
}`, [
    step(6, { main: [arr('nums', '1', '2', '3')] }, [], 'An array holds its three numbers inside the variable.'),
    step(1, { main: [arr('nums', '1', '2', '3')], zero: [arr('a', '1', '2', '3', { copiedFrom: 'nums' })] }, [], 'The call copies all three numbers into the parameter a.'),
    step(2, { main: [arr('nums', '1', '2', '3')], zero: [arr('a', '0', '2', '3')] }, [], 'The function changes its copy.'),
    step(8, { main: [arr('nums', '1', '2', '3')] }, [], 'The copy is gone. nums is as it was.', '[1 2 3]'),
  ], caveat),
  trace('Pass a pointer to an array', `func zero(a *[3]int) {
	a[0] = 0
}

func main() {
	nums := [3]int{1, 2, 3}
	zero(&nums)
	fmt.Println(nums)
}`, [
    step(6, { main: [arr('nums', '1', '2', '3')] }, [], 'An array holds its three numbers inside the variable.'),
    step(1, { main: [arr('nums', '1', '2', '3')], zero: [ptr('a')] }, [], 'The call copies one address, 8 bytes, whatever the length of the array.'),
    step(2, { main: [arr('nums', '0', '2', '3')], zero: [ptr('a')] }, [], 'a[0] follows the address. It changes the array of main.'),
    step(8, { main: [arr('nums', '0', '2', '3')] }, [], 'The change stays.', '[0 2 3]'),
  ], caveat),
  trace('A slice of an array', `a := [3]int{1, 2, 3}
s := a[:]
s[0] = 9
fmt.Println(a, len(s), cap(s))`, [
    step(1, { main: [arr('a', '1', '2', '3')] }, [], 'An array of three numbers.'),
    step(2, { main: [arr('a', '1', '2', '3'), value('s', '[]int', [{ name: 'ptr', bytes: 8, to: { local: 'a' }, via: 'shared' }, { name: 'len', bytes: 8, text: '3' }, { name: 'cap', bytes: 8, text: '3' }])] }, [], 'a[:] makes a slice of the whole array. It points at a, and nothing is copied.'),
    step(3, { main: [arr('a', '9', '2', '3'), value('s', '[]int', [{ name: 'ptr', bytes: 8, to: { local: 'a' }, via: 'shared' }, { name: 'len', bytes: 8, text: '3' }, { name: 'cap', bytes: 8, text: '3' }])] }, [], 'Writing through the slice writes into the array.'),
    step(4, { main: [arr('a', '9', '2', '3'), value('s', '[]int', [{ name: 'ptr', bytes: 8, to: { local: 'a' }, via: 'shared' }, { name: 'len', bytes: 8, text: '3' }, { name: 'cap', bytes: 8, text: '3' }])] }, [], 'The array has the change. The slice has length 3 and capacity 3.', '[9 2 3] 3 3'),
  ], caveat),
];
