import { step, trace, value } from '../../../rust/memory.ts';

const caveat = 'One square is one byte, on a 64-bit computer. This is an illustration: the compiler may keep small values in the processor. A real address is a large number, which the arrow stands for.';
const int = (n: string, text?: string, extra = {}) => value(n, 'int', [{ bytes: 8, text }], extra);
const ptr = (n: string, to: string, extra = {}) => value(n, '*int', [{ name: 'ptr', bytes: 8, to: { local: to }, via: 'shared' }], extra);
const nil = value('p', '*int', [{ name: 'ptr', bytes: 8, text: 'nil' }]);

export const traces = [
  trace('Take an address', `x := 5
p := &x
*p = 6
fmt.Println(x, *p)`, [
    step(1, { main: [int('x', '5')] }, [], 'x is a variable that holds 5.'),
    step(2, { main: [int('x', '5'), ptr('p', 'x')] }, [], '&x is the address of x. p holds it, so p is a pointer to x.'),
    step(3, { main: [int('x', '6'), ptr('p', 'x')] }, [], '*p follows the address. Writing to *p writes to x itself.'),
    step(4, { main: [int('x', '6'), ptr('p', 'x')] }, [], 'x and *p are the same place, so both are 6.', '6 6'),
  ], caveat),
  trace('nil', `var p *int
fmt.Println(p == nil, p)
x := 1
p = &x
fmt.Println(p == nil, *p)`, [
    step(1, { main: [nil] }, [], 'A pointer without a value is nil. It points at nothing.'),
    step(2, { main: [nil] }, [], 'You can compare a nil pointer, and print it.', 'true <nil>'),
    step(3, { main: [nil, int('x', '1')] }, [], 'x is a variable with its own place.', 'true <nil>'),
    step(4, { main: [ptr('p', 'x'), int('x', '1')] }, [], 'p now holds the address of x.', 'true <nil>'),
    step(5, { main: [ptr('p', 'x'), int('x', '1')] }, [], 'p is not nil, and *p can be read.', 'true <nil>\nfalse 1'),
  ], caveat),
  trace('Two pointers', `x := 5
p := &x
q := p
y := x
*q = 7
fmt.Println(x, y, p == q)`, [
    step(1, { main: [int('x', '5')] }, [], 'x holds 5.'),
    step(2, { main: [int('x', '5'), ptr('p', 'x')] }, [], 'p holds the address of x.'),
    step(3, { main: [int('x', '5'), ptr('p', 'x'), ptr('q', 'x', { copiedFrom: 'p' })] }, [], 'Assignment copies the address. q points at x too. No second int exists.'),
    step(4, { main: [int('x', '5'), ptr('p', 'x'), ptr('q', 'x'), int('y', '5', { copiedFrom: 'x' })] }, [], 'y := x copies the number. y is a separate variable.'),
    step(5, { main: [int('x', '7'), ptr('p', 'x'), ptr('q', 'x'), int('y', '5')] }, [], 'Writing through q changes x, the one place both pointers lead to. y does not change.'),
    step(6, { main: [int('x', '7'), ptr('p', 'x'), ptr('q', 'x'), int('y', '5')] }, [], 'p and q hold the same address, so they are equal.', '7 5 true'),
  ], caveat),
];
