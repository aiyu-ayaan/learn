import { step, trace, value } from '../../../rust/memory.ts';

const caveat = 'One square is one byte, on a 64-bit computer. This is an illustration: the compiler may keep small values in the processor, and the letters of a text in the program are stored with the program.';
const int = (n: string) => ({ bytes: 8, text: n });
const point = (name: string, x: string, y: string, extra = {}) => value(name, 'Point', [{ name: 'X', ...int(x) }, { name: 'Y', ...int(y) }], extra);
const arr = (name: string, a: string, b: string, c: string, extra = {}) => value(name, '[3]int', [{ name: '0', ...int(a) }, { name: '1', ...int(b) }, { name: '2', ...int(c) }], extra);
const bag = (name: string, label: string, extra = {}) => value(name, 'Bag', [
  { name: 'Name', bytes: 16, text: `"${label}"` },
  { name: 'ptr', bytes: 8, to: { alloc: 'A' }, via: 'shared' },
  { name: 'len', ...int('2') },
  { name: 'cap', ...int('2') },
], extra);
const items = (first: string) => ({ id: 'A', state: 'live' as const, cells: [first, '2'].map((text) => int(text)) });

export const traces = [
  trace('A struct', `type Point struct{ X, Y int }

func main() {
	p := Point{1, 2}
	q := p
	q.X = 9
	fmt.Println(p, q)
}`, [
    step(4, { main: [point('p', '1', '2')] }, [], 'A Point is two ints, side by side in one variable. There is no pointer.'),
    step(5, { main: [point('p', '1', '2'), point('q', '1', '2', { copiedFrom: 'p' })] }, [], 'q := p copies every byte of p into a new variable.'),
    step(6, { main: [point('p', '1', '2'), point('q', '9', '2')] }, [], 'Only q changes. The two variables are separate.'),
    step(7, { main: [point('p', '1', '2'), point('q', '9', '2')] }, [], 'p is as it was.', '{1 2} {9 2}'),
  ], caveat),
  trace('An array', `a := [3]int{1, 2, 3}
b := a
b[0] = 9
fmt.Println(a, b)`, [
    step(1, { main: [arr('a', '1', '2', '3')] }, [], 'An array holds its items inside the variable.'),
    step(2, { main: [arr('a', '1', '2', '3'), arr('b', '1', '2', '3', { copiedFrom: 'a' })] }, [], 'All three items are copied. This costs 24 bytes here, and more for a larger array.'),
    step(3, { main: [arr('a', '1', '2', '3'), arr('b', '9', '2', '3')] }, [], 'Only b changes.'),
    step(4, { main: [arr('a', '1', '2', '3'), arr('b', '9', '2', '3')] }, [], 'a is as it was.', '[1 2 3] [9 2 3]'),
  ], caveat),
  trace('A struct with a slice', `type Bag struct {
	Name  string
	Items []int
}

func main() {
	a := Bag{"x", []int{1, 2}}
	b := a
	b.Name = "y"
	b.Items[0] = 9
	fmt.Println(a, b)
}`, [
    step(7, { main: [bag('a', 'x')] }, [items('1')], 'The struct holds a text and the three parts of a slice. The items of the slice are elsewhere.'),
    step(8, { main: [bag('a', 'x'), bag('b', 'x', { copiedFrom: 'a' })] }, [items('1')], 'b := a copies every byte of a, including the address of the slice. There is still one array of items.'),
    step(9, { main: [bag('a', 'x'), bag('b', 'y')] }, [items('1')], 'Name is a plain value inside the struct, so only b changes.'),
    step(10, { main: [bag('a', 'x'), bag('b', 'y')] }, [items('9')], 'The write goes through the copied address. Both structs see it.'),
    step(11, { main: [bag('a', 'x'), bag('b', 'y')] }, [items('9')], 'A copy of a struct copies what is inside it, and nothing that it points to.', '{x [9 2]} {y [9 2]}'),
  ], caveat),
];
