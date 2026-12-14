import { step, trace, value } from '../../../rust/memory.ts';

const int = (n: string, text?: string, extra = {}) => value(n, 'int', [{ bytes: 8, text }], extra);
const caveat = 'One square is one byte, on a 64-bit computer. This is an illustration: Go passes many arguments and results in the processor.';

export const traces = [
  trace('Two results', `func divide(a, b int) (int, int) {
	return a / b, a % b
}

func main() {
	q, r := divide(7, 2)
	fmt.Println(q, r)
}`, [
    step(1, { main: [], divide: [int('a', '7'), int('b', '2')] }, [], 'The call copies 7 and 2 into the parameters.'),
    step(2, { main: [], divide: [int('a', '7'), int('b', '2')] }, [], 'return calculates both results, 3 and 1.'),
    step(6, { main: [int('q', '3'), int('r', '1')] }, [], 'The function is over, and its variables are gone. The results go into q and r.'),
    step(7, { main: [int('q', '3'), int('r', '1')] }, [], 'Two results, without a list or a struct around them.', '3 1'),
  ], caveat),
  trace('Named results', `func split(sum int) (x, y int) {
	x = sum / 3
	y = sum - x
	return
}

func main() {
	fmt.Println(split(9))
}`, [
    step(1, { main: [], split: [int('sum', '9'), int('x', '0'), int('y', '0')] }, [], 'Named results are variables. They start with their zero value.'),
    step(2, { main: [], split: [int('sum', '9'), int('x', '3'), int('y', '0')] }, [], 'x gets a value like any variable.'),
    step(3, { main: [], split: [int('sum', '9'), int('x', '3'), int('y', '6')] }, [], 'y too.'),
    step(4, { main: [], split: [int('sum', '9'), int('x', '3'), int('y', '6')] }, [], 'A return without values gives back what is in x and y.'),
    step(8, { main: [] }, [], 'Println gets both results.', '3 6'),
  ], caveat),
];
