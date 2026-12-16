// Results from real runs with go1.22.2 linux/amd64.
import { step, trace, value } from '../../../rust/memory.ts';

const caveat = 'In Go 1.23+ (or Go 1.22 with GOEXPERIMENT=rangefunc), a for-range loop over a function compiles into this exact yield-callback call.';

const num = (name: string, n: string) =>
  value(name, 'int', [{ bytes: 8, text: n }]);

const boolVal = (name: string, b: string) =>
  value(name, 'bool', [{ bytes: 1, text: b }]);

const fnVal = (name: string, label: string) =>
  value(name, 'func', [{ bytes: 8, text: label }]);

export const traces = [
  trace('Yield and early stop', `func countUp(limit int) func(yield func(int) bool) {
	return func(yield func(int) bool) {
		for i := 1; i <= limit; i++ {
			if !yield(i) {
				return
			}
		}
	}
}

func main() {
	seq := countUp(5)
	seq(func(v int) bool {
		fmt.Println("got:", v)
		return v < 3
	})
}`, [
    step(12, { main: [fnVal('seq', 'countUp(5)')] }, [], 'countUp(5) returns an iterator function capturing limit = 5.'),
    step(13, { main: [fnVal('seq', 'countUp(5)')], seq: [num('limit', '5'), fnVal('yield', 'loop body')] }, [], 'main passes the loop body as yield into seq.'),
    step(3, { main: [fnVal('seq', 'countUp(5)')], seq: [num('limit', '5'), num('i', '1')] }, [], 'The iterator starts at i = 1 and calls yield(1).'),
    step(14, { main: [fnVal('seq', 'countUp(5)')], seq: [num('limit', '5'), num('i', '1')], yield: [num('v', '1')] }, [], 'yield prints got: 1 and returns 1 < 3 (true) to keep going.'),
    step(4, { main: [fnVal('seq', 'countUp(5)')], seq: [num('limit', '5'), num('i', '2')], yield: [num('v', '2')] }, [], 'i = 2: yield prints got: 2 and returns 2 < 3 (true).'),
    step(4, { main: [fnVal('seq', 'countUp(5)')], seq: [num('limit', '5'), num('i', '3')], yield: [num('v', '3'), boolVal('keep', 'false')] }, [], 'i = 3: yield prints got: 3 and returns 3 < 3 (false), meaning break.'),
    step(5, { main: [fnVal('seq', 'countUp(5)')], seq: [num('limit', '5'), num('i', '3')] }, [], '!yield(3) is true, so seq returns early without ever reaching 4 or 5.'),
    step(17, { main: [] }, [], 'Control returns to main after 3 values.', 'got: 1\ngot: 2\ngot: 3'),
  ], caveat),
];
