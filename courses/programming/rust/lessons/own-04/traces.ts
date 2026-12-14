import { freed, gone, letters, step, string, trace, value } from '../../memory.ts';

const plain = 'One square is one byte. This is an illustration: the compiler may keep small values in the processor instead of the stack.';
const int = (name: string, copiedFrom?: string) => value(name, 'i32', [{ bytes: 4, text: '5' }], { copiedFrom });
const point = (name: string, copiedFrom?: string) =>
  value(name, 'Point', [{ name: 'x', bytes: 4, text: '1' }, { name: 'y', bytes: 4, text: '2' }], { copiedFrom });
const [A, B] = [letters('A', 'hi'), letters('B', 'hi')];
const [a, b] = [string('a', 'A', 2), string('b', 'B', 2)];

export const traces = [
  trace('i32', `fn main() {
    let a = 5;
    let b = a;
    println!("{a} {b}");
}`, [
    step(2, { main: [int('a')] }, [], 'a is 4 bytes on the stack. Nothing is on the heap.'),
    step(3, { main: [int('a'), int('b', 'a')] }, [], 'The 4 bytes are copied. They are the whole value, so both variables are complete.'),
    step(4, { main: [int('a'), int('b')] }, [], 'Both names work.', '5 5'),
    step(5, { main: [gone(int('a')), gone(int('b'))] }, [], 'Both variables end. There is nothing to free.', '5 5'),
  ], plain),
  trace('Point', `#[derive(Clone, Copy)]
struct Point { x: i32, y: i32 }

fn main() {
    let a = Point { x: 1, y: 2 };
    let b = a;
    println!("{} {}", a.x, b.y);
}`, [
    step(5, { main: [point('a')] }, [], 'a is two numbers side by side: 8 bytes on the stack.'),
    step(6, { main: [point('a'), point('b', 'a')] }, [], 'Point is Copy, so all 8 bytes are copied and a stays usable.'),
    step(7, { main: [point('a'), point('b')] }, [], 'Both names work.', '1 2'),
    step(8, { main: [gone(point('a')), gone(point('b'))] }, [], 'Both variables end. There is nothing to free.', '1 2'),
  ], plain),
  trace('String', `fn main() {
    let a = String::from("hi");
    let b = a.clone();
    println!("{a} {b}");
}`, [
    step(2, { main: [a] }, [A], 'a owns two letters on the heap.'),
    step(3, { main: [a, b] }, [A, { ...B, copiedFrom: 'A' }], 'clone asks for new memory and copies the letters. Now there are two owners of two texts.'),
    step(4, { main: [a, b] }, [A, B], 'Both names work.', 'hi hi'),
    step(5, { main: [gone(a), gone(b)] }, [freed(A), freed(B)], 'Each variable frees its own letters.', 'hi hi'),
  ]),
];
