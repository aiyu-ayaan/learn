import { step, trace, value } from '../../../rust/memory.ts';

const caveat = 'One square is one byte, on a 64-bit computer. This is an illustration: Go passes many arguments and results in the processor, and the compiler may keep small values there.';
const int = (n: string, text?: string, extra = {}) => value(n, 'int', [{ bytes: 8, text }], extra);
const ptr = (n: string, to: string, extra = {}) => value(n, '*int', [{ name: 'ptr', bytes: 8, to: { local: to }, via: 'shared' }], extra);
const nil = value('n', '*int', [{ name: 'ptr', bytes: 8, text: 'nil' }]);

export const traces = [
  trace('Pass a number', `func double(n int) {
	n = n * 2
}

func main() {
	x := 4
	double(x)
	fmt.Println(x)
}`, [
    step(6, { main: [int('x', '4')] }, [], 'x holds 4.'),
    step(1, { main: [int('x', '4')], double: [int('n', '4', { copiedFrom: 'x' })] }, [], 'The call copies 4 into the parameter n. n is a new variable.'),
    step(2, { main: [int('x', '4')], double: [int('n', '8')] }, [], 'The function doubles its own copy.'),
    step(8, { main: [int('x', '4')] }, [], 'double is over and n is gone. x was never touched.', '4'),
  ], caveat),
  trace('Pass a pointer', `func double(n *int) {
	*n = *n * 2
}

func main() {
	x := 4
	double(&x)
	fmt.Println(x)
}`, [
    step(6, { main: [int('x', '4')] }, [], 'x holds 4.'),
    step(1, { main: [int('x', '4')], double: [ptr('n', 'x')] }, [], 'The call copies an address into n. The argument &x is the address of x.'),
    step(2, { main: [int('x', '8')], double: [ptr('n', 'x')] }, [], '*n follows the address, so the function writes into x of main.'),
    step(8, { main: [int('x', '8')] }, [], 'n is gone, and the change stays in x.', '8'),
  ], caveat),
  trace('Change the pointer itself', `func reset(n *int) {
	n = nil
}

func main() {
	x := 4
	p := &x
	reset(p)
	fmt.Println(p != nil, x)
}`, [
    step(7, { main: [int('x', '4'), ptr('p', 'x')] }, [], 'p holds the address of x.'),
    step(1, { main: [int('x', '4'), ptr('p', 'x')], reset: [ptr('n', 'x', { copiedFrom: 'p' })] }, [], 'The call copies the address into n. A pointer is passed by value like any other value.'),
    step(2, { main: [int('x', '4'), ptr('p', 'x')], reset: [nil] }, [], 'n = nil changes the copy. p in main is not touched.'),
    step(9, { main: [int('x', '4'), ptr('p', 'x')] }, [], 'p still leads to x, and x is still 4.', 'true 4'),
  ], caveat),
];
