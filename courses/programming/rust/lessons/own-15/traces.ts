import { gone, step, trace, value } from '../../memory.ts';

const loud = (id: string, name: string, letter: string) => ({ ...value(name, 'Loud', [{ bytes: 4, text: `'${letter}'` }]), id });
const [a, b, t] = [loud('a', '_a', 'a'), loud('b', '_b', 'b'), loud('t', 'no name', 't')];

export const traces = [
  trace('drop order', `struct Loud(char);

impl Drop for Loud {
    fn drop(&mut self) {
        println!("drop {}", self.0);
    }
}

fn main() {
    let _a = Loud('a');
    let _b = Loud('b');
    Loud('t');
    println!("end of main");
}`, [
    step(10, { main: [a] }, [], '_a is made first.'),
    step(11, { main: [a, b] }, [], '_b is made second.'),
    step(12, { main: [a, b, gone(t)] }, [], 'This value has no name. It is a temporary, so it is dropped at the semicolon.', 'drop t'),
    step(13, { main: [a, b] }, [], 'The last line of main runs. Nothing else has been dropped yet.', 'drop t\nend of main'),
    step(14, { main: [a, gone(b)] }, [], 'main ends. The variable made last is dropped first.', 'drop t\nend of main\ndrop b'),
    step(14, { main: [gone(a), gone(b)] }, [], 'Then the one before it.', 'drop t\nend of main\ndrop b\ndrop a'),
  ], 'One square is one byte. This is an illustration: the compiler decides where each value is stored.'),
];
