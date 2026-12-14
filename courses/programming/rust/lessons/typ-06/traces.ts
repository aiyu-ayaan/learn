import { freed, gone, int, letters, step, string, trace, value, SMALL } from '../../memory.ts';

const TYPE = 'Option<String>';
const none = (name: string) => value(name, TYPE, [{ name: 'ptr', bytes: 8 }, { name: 'len', bytes: 8 }, { name: 'cap', bytes: 8, text: 'None' }]);
const some = (name: string) => string(name, 'A', 3, 3, { type: TYPE });
const A = letters('A', 'Ana');
const out = 'Some("Ana") None';

const tip = (name: string, text?: string) => value(name, 'Option<i32>', [{ name: 'tag', bytes: 4, text: text ? 'Some' : 'None' }, { name: 'value', bytes: 4, text }]);

export const traces = [
  trace('A seat and a guest', `fn main() {
    let mut seat: Option<String> = None;
    seat = Some(String::from("Ana"));
    let guest = seat.take();
    println!("{guest:?} {seat:?}");
}`, [
    step(2, { main: [none('seat')] }, [], 'The seat is empty. The 24 bytes for a String are reserved, and a mark in them says None.'),
    step(3, { main: [some('seat')] }, [A], 'Now there is a String inside. It owns its letters, as always.'),
    step(4, { main: [none('seat'), { ...some('guest'), copiedFrom: 'seat' }] }, [A], 'take moves the value out and leaves None behind. So seat stays usable.'),
    step(5, { main: [none('seat'), some('guest')] }, [A], 'guest has the name, and the seat is empty again.', out),
    step(6, { main: [gone(none('seat')), gone(some('guest'))] }, [freed(A)], 'guest frees the letters. A None has nothing to free.', out),
  ], 'One square is one byte. This is an illustration: the compiler may store the three parts of a String in another order, and it marks None with a capacity that no String can have.'),
  trace('A number or none', `fn main() {
    let a: Option<i32> = Some(5);
    let b: Option<i32> = None;
    let x = a.unwrap_or(0);
    let y = b.unwrap_or(0);
    println!("{x} {y}");
}`, [
    step(2, { main: [tip('a', '5')] }, [], 'An Option<i32> has a mark that says which case it is, and room for the number.'),
    step(3, { main: [tip('a', '5'), tip('b')] }, [], 'With None, the room for the number is there too, but nobody may read it.'),
    step(4, { main: [tip('a', '5'), tip('b'), int('x', 5)] }, [], 'unwrap_or gives the number inside. 5 is copied into x.'),
    step(5, { main: [tip('a', '5'), tip('b'), int('x', 5), int('y', 0)] }, [], 'b has no number, so y gets the value you wrote in the brackets.'),
    step(6, { main: [tip('a', '5'), tip('b'), int('x', 5), int('y', 0)] }, [], 'Both are normal numbers now.', '5 0'),
  ], SMALL),
];
