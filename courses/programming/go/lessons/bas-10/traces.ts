import { step, trace, value } from '../../../rust/memory.ts';

const int = (id: string, text: string) => value('x', 'int', [{ bytes: 8, text }], { id });
const caveat = 'One square is one byte, on a 64-bit computer. This is an illustration: the variables of a block are really stored in the frame of their function.';

const source = (op: string) => `x := 1
if true {
	x ${op} 2
	x++
	fmt.Println(x)
}
fmt.Println(x)`;

export const traces = [
  trace('x := 2', source(':='), [
    step(1, { main: [int('outer', '1')] }, [], 'x is 1.'),
    step(3, { main: [int('outer', '1')], 'if block': [int('inner', '2')] }, [], ':= makes a new variable in this block. From here on, x means the new one.'),
    step(4, { main: [int('outer', '1')], 'if block': [int('inner', '3')] }, [], 'The inner x grows.'),
    step(5, { main: [int('outer', '1')], 'if block': [int('inner', '3')] }, [], 'The block prints its own x.', '3'),
    step(7, { main: [int('outer', '1')] }, [], 'The block is over, and its x is gone. The outer x was never touched.', '3\n1'),
  ], caveat),
  trace('x = 2', source('='), [
    step(1, { main: [int('outer', '1')] }, [], 'x is 1.'),
    step(3, { main: [int('outer', '2')] }, [], '= stores into the variable that exists.'),
    step(4, { main: [int('outer', '3')] }, [], 'It grows.'),
    step(5, { main: [int('outer', '3')] }, [], 'There is only one x.', '3'),
    step(7, { main: [int('outer', '3')] }, [], 'So the change is visible after the block.', '3\n3'),
  ], caveat),
];
