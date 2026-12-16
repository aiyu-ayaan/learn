// Results from real runs with go 1.22.2.
import { step, trace, value } from '../../../rust/memory.ts';

const caveat = 'One square is one byte, on a 64-bit computer. An interface value is nil only when both its type word and its data word are nil.';
const nilPtr = value('p', '*MyErr', [{ name: 'ptr', bytes: 8, text: 'nil' }]);
const ifaceNil = value('err', 'error', [
  { name: 'type', bytes: 8, text: 'nil' },
  { name: 'data', bytes: 8, text: 'nil' },
]);
const ifaceTypedNil = value('err', 'error', [
  { name: 'type', bytes: 8, text: '*MyErr' },
  { name: 'data', bytes: 8, text: 'nil' },
]);

export const traces = [
  trace('Returning a nil pointer', `type MyErr struct{ msg string }
func (e *MyErr) Error() string { return e.msg }

func check() error {
	var p *MyErr
	return p
}

func main() {
	err := check()
	fmt.Println(err == nil)
}`, [
    step(5, { main: [], check: [nilPtr] }, [], 'p is a typed nil pointer: type *MyErr, value nil.'),
    step(6, { main: [], check: [nilPtr] }, [], 'return p converts *MyErr into an error interface: type becomes *MyErr, data becomes nil.'),
    step(10, { main: [ifaceTypedNil] }, [], 'err has type *MyErr and data nil. Because type is not nil, err is NOT nil!'),
    step(11, { main: [ifaceTypedNil] }, [], 'err == nil evaluates to false, even though the pointer inside is nil.', 'false'),
  ], caveat),
  trace('Returning nil directly', `type MyErr struct{ msg string }
func (e *MyErr) Error() string { return e.msg }

func check() error {
	var p *MyErr
	if p == nil {
		return nil
	}
	return p
}

func main() {
	err := check()
	fmt.Println(err == nil)
}`, [
    step(5, { main: [], check: [nilPtr] }, [], 'p is nil.'),
    step(7, { main: [], check: [nilPtr] }, [], 'Instead of returning p, check returns an untyped nil.'),
    step(13, { main: [ifaceNil] }, [], 'Returning nil sets both type and data in err to nil.'),
    step(14, { main: [ifaceNil] }, [], 'Both words are nil, so err == nil is true.', 'true'),
  ], caveat),
];
