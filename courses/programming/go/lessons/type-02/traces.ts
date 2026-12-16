// Results from real runs with go 1.22.2.
import { step, trace, value } from '../../../rust/memory.ts';

const caveat = 'One square is one byte, on a 64-bit computer. This is an illustration: the compiler may keep small values in the processor instead of the stack.';
const counter = (id: string, n: string, extra = {}) => value(id, 'Counter', [{ name: 'n', bytes: 8, text: n }], { name: 'c', ...extra });
const ptr = (id: string, to: string, extra = {}) => value(id, '*Counter', [{ name: 'ptr', bytes: 8, to: { local: to }, via: 'shared' }], { name: 'c', ...extra });

export const traces = [
  trace('Value receiver', `type Counter struct{ n int }

func (c Counter) Inc() {
	c.n++
}

func main() {
	c := Counter{}
	c.Inc()
	fmt.Println(c.n)
}`, [
    step(8, { main: [counter('main_c', '0')] }, [], 'c starts with n set to 0.'),
    step(3, { main: [counter('main_c', '0')], Inc: [counter('inc_c', '0', { copiedFrom: 'main_c' })] }, [], 'The receiver (c Counter) is a value parameter. Calling c.Inc() copies c into Inc.'),
    step(4, { main: [counter('main_c', '0')], Inc: [counter('inc_c', '1')] }, [], 'c.n++ increments the copy inside Inc. The original in main is untouched.'),
    step(10, { main: [counter('main_c', '0')] }, [], 'Inc returns and its copy is gone. c.n in main is still 0.', '0'),
  ], caveat),
  trace('Pointer receiver', `type Counter struct{ n int }

func (c *Counter) Inc() {
	c.n++
}

func main() {
	c := Counter{}
	c.Inc()
	fmt.Println(c.n)
}`, [
    step(8, { main: [counter('main_c', '0')] }, [], 'c starts with n set to 0.'),
    step(3, { main: [counter('main_c', '0')], Inc: [ptr('inc_c', 'main_c')] }, [], 'The receiver (c *Counter) is a pointer. Go automatically takes &c for the call.'),
    step(4, { main: [counter('main_c', '1')], Inc: [ptr('inc_c', 'main_c')] }, [], 'c.n++ follows the pointer and increments n in main.'),
    step(10, { main: [counter('main_c', '1')] }, [], 'Inc returns. The change stays in main.', '1'),
  ], caveat),
];
