import { int as number, step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const int = (n: string, v: number, extra = {}) => number(n, v, { type: 'int', ...extra });
const S = (...c: string[]) => object('S', c, 2);
const caveat = 'One square is one byte. This is an illustration: the header of an object is not drawn, a letter takes 2 bytes here, and a reference may take 4 bytes in the JVM.';

export const traces = [
  trace('Two ints', `int n = 4;
int m = n;
m = 9;
System.out.println(n + " " + m);`, [
    step(1, { main: [int('n', 4)] }, [], 'n is a slot that holds the number 4 itself.'),
    step(2, { main: [int('n', 4), int('m', 4, { copiedFrom: 'n' })] }, [], 'The 4 is copied into a new slot, m.'),
    step(3, { main: [int('n', 4), int('m', 9)] }, [], 'Only the slot of m changes.'),
    step(4, { main: [int('n', 4), int('m', 9)] }, [], 'The two slots are independent.', '4 9'),
  ], caveat),
  trace('Two references', `StringBuilder s = new StringBuilder("hi");
StringBuilder t = s;
t.append("!");
System.out.println(s + " " + t);`, [
    step(1, { main: [name('s', 'S')] }, [S('h', 'i')], 'The object is on the heap. s is a slot that holds a reference to it.'),
    step(2, { main: [name('s', 'S'), name('t', 'S', { copiedFrom: 's' })] }, [S('h', 'i')], 'The reference is copied into t. The object is not.'),
    step(3, { main: [name('s', 'S'), name('t', 'S')] }, [S('h', 'i', '!')], 'append changes the object that t leads to. s leads there too.'),
    step(4, { main: [name('s', 'S'), name('t', 'S')] }, [S('h', 'i', '!')], 'Both slots lead to the changed object.', 'hi! hi!'),
  ], caveat),
];
