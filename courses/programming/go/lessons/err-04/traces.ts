// Results from real runs with go1.22.2 linux/amd64.
import { step, trace, value } from '../../../rust/memory.ts';

const caveat = 'The trace shows call frames, deferred functions and values on the stack. A panic unwinds frames from top to bottom, running each frame\'s deferred calls before popping it.';

const state = (name: string, label: string, text: string) =>
  value(name, label, [{ bytes: 8, text }]);

export const traces = [
  trace('Recover catches a panic', `func boom() {
	panic("boom")
}

func safe() {
	defer func() {
		if r := recover(); r != nil {
			fmt.Println("caught:", r)
		}
	}()
	boom()
	fmt.Println("unreachable")
}

func main() {
	safe()
	fmt.Println("after")
}`, [
    step(16, { main: [], safe: [] }, [], 'main calls safe, pushing a frame onto the stack.'),
    step(6, { main: [], safe: [state('defer', 'deferred', 'recover()')] }, [], 'safe registers a deferred function before calling boom.'),
    step(11, { main: [], safe: [state('defer', 'deferred', 'recover()')], boom: [] }, [], 'safe calls boom.'),
    step(2, { main: [], safe: [state('defer', 'deferred', 'recover()')], boom: [state('panic', 'panic', '"boom"')] }, [], 'boom panics. Normal execution stops and boom unwinds.'),
    step(7, { main: [], safe: [state('r', 'any', '"boom"')] }, [], 'Unwinding reaches safe and runs its deferred function. recover() catches "boom" and stops the panic.'),
    step(17, { main: [] }, [], 'safe returns normally. Line 12 never ran, and main prints after.', 'caught: boom\nafter'),
  ], caveat),
  trace('Defers run while unwinding', `func inner() {
	defer fmt.Println("inner defer")
	panic("stop")
}

func outer() {
	defer func() {
		if r := recover(); r != nil {
			fmt.Println("outer recovered:", r)
		}
	}()
	inner()
}

func main() {
	outer()
	fmt.Println("done")
}`, [
    step(16, { main: [], outer: [] }, [], 'main calls outer.'),
    step(7, { main: [], outer: [state('defer', 'deferred', 'recover()')] }, [], 'outer registers its deferred recover function.'),
    step(12, { main: [], outer: [state('defer', 'deferred', 'recover()')], inner: [] }, [], 'outer calls inner.'),
    step(2, { main: [], outer: [state('defer', 'deferred', 'recover()')], inner: [state('defer', 'deferred', 'Println')] }, [], 'inner registers its own deferred Println.'),
    step(3, { main: [], outer: [state('defer', 'deferred', 'recover()')], inner: [state('defer', 'deferred', 'Println'), state('panic', 'panic', '"stop"')] }, [], 'inner panics. Before inner pops, its deferred Println runs.'),
    step(8, { main: [], outer: [state('r', 'any', '"stop"')] }, [], 'Unwinding reaches outer. Its deferred recover() catches "stop".'),
    step(17, { main: [] }, [], 'outer returns normally and main prints done.', 'inner defer\nouter recovered: stop\ndone'),
  ], caveat),
];
