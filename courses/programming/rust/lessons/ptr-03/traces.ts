// Written by hand. The program was run with rustc 1.100.1.
import { SMALL, gone, step, trace, value } from '../../memory.ts';

const noisy = (name: string) => value(name, 'Noisy', [{ bytes: 16, text: `"${name}"` }]);
const [a, b, c] = ['a', 'b', 'c'].map(noisy);
const self = (n: string) => ({ ...value('self', '&mut Noisy', [{ bytes: 8, to: { local: n }, via: 'mut' as const }]) });

export const traces = [
  trace('Three values with Drop', `struct Noisy(&'static str);

impl Drop for Noisy {
    fn drop(&mut self) {
        println!("drop {}", self.0);
    }
}

fn main() {
    let a = Noisy("a");
    let b = Noisy("b");
    {
        let c = Noisy("c");
        println!("inner");
    }
    drop(a);
    println!("end of main");
}`, [
    step(10, { main: [a] }, [], 'a is made. Noisy holds a reference to text in the program file.'),
    step(11, { main: [a, b] }, [], 'b is made.'),
    step(13, { main: [a, b, c] }, [], 'c lives only inside the inner block.'),
    step(14, { main: [a, b, c] }, [], 'The block prints.', 'inner'),
    step(5, { main: [a, b, c], drop: [self('c')] }, [], 'At the closing brace of the block, c goes out of scope. The compiler calls its drop method.', 'inner\ndrop c'),
    step(16, { main: [gone(a, 'moved'), b, gone(c)] }, [], 'drop(a) moves a into the function std::mem::drop, which ends at once, so a is dropped here.', 'inner\ndrop c\ndrop a'),
    step(17, { main: [gone(a, 'moved'), b, gone(c)] }, [], 'a is gone early. b is still alive.', 'inner\ndrop c\ndrop a\nend of main'),
    step(18, { main: [gone(a, 'moved'), gone(b), gone(c)] }, [], 'main ends, and b is dropped last.', 'inner\ndrop c\ndrop a\nend of main\ndrop b'),
  ], SMALL),
];
