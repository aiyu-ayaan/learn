// Results from real runs with go 1.22.2.
import { step, trace, value } from '../../../rust/memory.ts';

const caveat = 'One square is one byte, on a 64-bit computer. An interface value is two words: a type pointer and a data pointer. Small or non-escaping values may avoid a heap allocation.';
const int = (n: string) => ({ bytes: 8, text: n });
const rect = (name: string, w: string, h: string, extra = {}) =>
  value(name, 'Rect', [{ name: 'W', ...int(w) }, { name: 'H', ...int(h) }], extra);
const rectAlloc = (id: string, w: string, h: string) => ({
  id,
  state: 'live' as const,
  cells: [{ bytes: 8, text: w }, { bytes: 8, text: h }],
});
const ifaceNil = value('s', 'Shape', [
  { name: 'type', bytes: 8, text: 'nil' },
  { name: 'data', bytes: 8, text: 'nil' },
]);
const ifaceVal = (typeName: string, target: { alloc: string } | { local: string }) =>
  value('s', 'Shape', [
    { name: 'type', bytes: 8, text: typeName },
    { name: 'data', bytes: 8, to: target, via: 'shared' },
  ]);

export const traces = [
  trace('Value in an interface', `type Shape interface{ Area() int }
type Rect struct{ W, H int }
func (r Rect) Area() int { return r.W * r.H }

func main() {
	var s Shape
	r := Rect{3, 4}
	s = r
	r.W = 9
	fmt.Println(s.Area(), r.Area())
}`, [
    step(6, { main: [ifaceNil] }, [], 'A zero interface value has both words set to nil: (type: nil, data: nil).'),
    step(7, { main: [ifaceNil, rect('r', '3', '4')] }, [], 'r is a Rect{3, 4} on the stack.'),
    step(8, { main: [ifaceVal('Rect', { alloc: 'D' }), rect('r', '3', '4')] }, [rectAlloc('D', '3', '4')], 's = r sets type to Rect and stores a copy of r for data.'),
    step(9, { main: [ifaceVal('Rect', { alloc: 'D' }), rect('r', '9', '4')] }, [rectAlloc('D', '3', '4')], 'Changing r.W to 9 only changes r, not the copy held by s.'),
    step(10, { main: [ifaceVal('Rect', { alloc: 'D' }), rect('r', '9', '4')] }, [rectAlloc('D', '3', '4')], 's.Area() reads the copy (12), while r.Area() reads r (36).', '12 36'),
  ], caveat),
  trace('Pointer in an interface', `type Shape interface{ Area() int }
type Rect struct{ W, H int }
func (r Rect) Area() int { return r.W * r.H }

func main() {
	var s Shape
	r := Rect{3, 4}
	s = &r
	r.W = 9
	fmt.Println(s.Area(), r.Area())
}`, [
    step(6, { main: [ifaceNil] }, [], 's starts with both words set to nil.'),
    step(7, { main: [ifaceNil, rect('r', '3', '4')] }, [], 'r is a Rect{3, 4}.'),
    step(8, { main: [ifaceVal('*Rect', { local: 'r' }), rect('r', '3', '4')] }, [], 's = &r sets type to *Rect and stores the address of r directly in data.'),
    step(9, { main: [ifaceVal('*Rect', { local: 'r' }), rect('r', '9', '4')] }, [], 'Changing r.W to 9 updates the same Rect that s points to.'),
    step(10, { main: [ifaceVal('*Rect', { local: 'r' }), rect('r', '9', '4')] }, [], 'Both s.Area() and r.Area() see W = 9 and return 36.', '36 36'),
  ], caveat),
];
