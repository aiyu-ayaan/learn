// Written by hand. The program was run with rustc 1.100.1; size_of_val(&add) printed 8.
import { SMALL, gone, int, step, trace, value } from '../../memory.ts';

const base = int('base', 10);
const add = value('add', 'closure', [{ name: 'base', bytes: 8, to: { local: 'base' }, via: 'shared' }]);
const x = (n: number) => int('x', n);
const a = int('a', 11);
const b = int('b', 15);

export const traces = [
  trace('A closure that reads base', `fn main() {
    let base = 10;
    let add = |x: i32| x + base;
    let a = add(1);
    let b = add(5);
    println!("{a} {b}");
}`, [
    step(2, { main: [base] }, [], 'base holds 10.'),
    step(3, { main: [base, add] }, [], 'add is a value of 8 bytes: the address of base. The code of the closure is compiled once, like a function, and is not stored here.'),
    step(3, { main: [base, add], '{closure}': [x(1)] }, [], 'add(1) runs the body. x is 1, and base is read through the address that add holds.'),
    step(4, { main: [base, add, a] }, [], 'The call returns 1 + 10. a is 11.'),
    step(3, { main: [base, add, a], '{closure}': [x(5)] }, [], 'add(5) runs the same body with x = 5. base is read again, at the same address.'),
    step(5, { main: [base, add, a, b] }, [], 'b is 15.'),
    step(6, { main: [base, add, a, b] }, [], 'println! prints both.', '11 15'),
    step(7, { main: [gone(base), gone(add), gone(a), gone(b)] }, [], 'main ends. add is dropped like any other value, and so is base.', '11 15'),
  ], SMALL),
];
