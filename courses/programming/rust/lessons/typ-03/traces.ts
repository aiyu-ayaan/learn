import { gone, ref, step, trace, value, SMALL } from '../../memory.ts';

const c = (n: number) => value('c', 'Counter', [{ name: 'count', bytes: 4, text: String(n) }]);
const me = (n: number) => ({ ...value('self', 'Counter', [{ name: 'count', bytes: 4, text: String(n) }]), copiedFrom: 'c' });

export const traces = [
  trace('Three kinds of self', `struct Counter { count: u32 }

impl Counter {
    fn get(&self) -> u32 {
        self.count
    }
    fn add(&mut self) {
        self.count += 1;
    }
    fn finish(self) -> u32 {
        self.count
    }
}

fn main() {
    let mut c = Counter { count: 0 };
    c.add();
    println!("{}", c.get());
    println!("{}", c.finish());
}`, [
    step(16, { main: [c(0)] }, [], 'c is a Counter. Its methods are not stored in it. Only the number is.'),
    step(7, { main: [c(0)], add: [ref('self', '&mut Counter', 'c', 'mut')] }, [], 'c.add() lends c for writing. Rust makes the reference by itself.'),
    step(8, { main: [c(1)], add: [ref('self', '&mut Counter', 'c', 'mut')] }, [], 'The method changes c through the reference.'),
    step(4, { main: [c(1)], get: [ref('self', '&Counter', 'c')] }, [], 'c.get() lends c for reading.'),
    step(18, { main: [c(1)] }, [], 'Both loans are over, and c is still here.', '1'),
    step(10, { main: [gone(c(1), 'moved')], finish: [me(1)] }, [], 'finish takes self without &. The whole Counter moves into the method.', '1'),
    step(19, { main: [gone(c(1), 'moved')] }, [], 'The method has ended, and the Counter with it. c cannot be used any more.', '1\n1'),
  ], SMALL),
];
