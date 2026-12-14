import { freed, gone, letters, step, string, trace, value } from '../../memory.ts';

const part = (owner: string, level: number, copied = false) => [
  value(`${owner}.level`, 'u32', [{ bytes: 4, text: String(level) }]),
  value(`${owner}.alive`, 'bool', [{ bytes: 1, text: 'true' }], copied ? { copiedFrom: 'ana.alive' } : {}),
];
const name = (owner: string) => string(`${owner}.name`, 'A', 3);
const A = letters('A', 'Ana');
const ana = [name('ana'), ...part('ana', 1)];
const left = [gone(name('ana'), 'moved'), ...part('ana', 1)];
const next = [name('next'), ...part('next', 2)];
const caveat = 'One square is one byte. The fields are drawn as separate cards. In memory they are side by side in one value, and the compiler may choose their order.';

export const traces = [
  trace('Change a field', `struct Player { name: String, level: u32, alive: bool }

fn main() {
    let mut ana = Player { name: String::from("Ana"), level: 1, alive: true };
    ana.level = 2;
    println!("{} {}", ana.name, ana.level);
}`, [
    step(4, { main: ana }, [A], 'One value with three fields. The name owns letters on the heap. The other two fields are stored in place.'),
    step(5, { main: [name('ana'), ...part('ana', 2)] }, [A], 'The dot chooses one field. Only its four bytes change.'),
    step(6, { main: [name('ana'), ...part('ana', 2)] }, [A], 'Reading works with the dot too.', 'Ana 2'),
    step(7, { main: [name('ana'), ...part('ana', 2)].map((l) => gone(l)) }, [freed(A)], 'ana ends, and all its fields end with it. The name frees its letters.', 'Ana 2'),
  ], caveat),
  trace('Take the rest from another', `struct Player { name: String, level: u32, alive: bool }

fn main() {
    let ana = Player { name: String::from("Ana"), level: 1, alive: true };
    let next = Player { level: 2, ..ana };
    println!("{} {}", next.name, next.level);
    println!("{}", ana.level);
}`, [
    step(4, { main: ana }, [A], 'ana has three fields.'),
    step(5, { main: [...left, { ...name('next'), copiedFrom: 'ana.name' }, ...part('next', 2, true)] }, [A], 'level is new. name and alive come from ana. The bool is copied, but the String moves, so ana.name is gone.'),
    step(6, { main: [...left, ...next] }, [A], 'next is complete, and owns the letters.', 'Ana 2'),
    step(7, { main: [...left, ...next] }, [A], 'ana.level was never touched, so it can still be read.', 'Ana 2\n1'),
    step(8, { main: [left[0], ...left.slice(1).map((l) => gone(l)), ...next.map((l) => gone(l))] }, [freed(A)], 'next frees the letters. ana has nothing left to free.', 'Ana 2\n1'),
  ], caveat),
];
