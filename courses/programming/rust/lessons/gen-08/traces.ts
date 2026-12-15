// Written by hand. Both programs were run with rustc 1.100.1, which also gave the sizes:
// Box<dyn Shape> and &dyn Shape take 16 bytes, Box<Circle> and Circle take 8.
import { gone, freed, step, trace, value } from '../../memory.ts';
import type { Allocation, Local } from '../../../../../src/lib/trace.ts';

const types = `trait Shape {
    fn area(&self) -> f64;
}
struct Circle { r: f64 }
struct Square { side: f64 }
impl Shape for Circle { fn area(&self) -> f64 { 3.0 * self.r * self.r } }
impl Shape for Square { fn area(&self) -> f64 { self.side * self.side } }
`;
const caveat = 'One square is one byte. This is an illustration: a vtable is drawn next to the heap, but it is part of the program itself and is never freed. Its exact layout is chosen by the compiler.';

const vtable = (id: string, size: string): Allocation => ({
  id, state: 'live',
  cells: [
    { name: 'drop', bytes: 8, text: 'fn' },
    { name: 'size', bytes: 8, text: size },
    { name: 'align', bytes: 8, text: '8' },
    { name: 'area', bytes: 8, text: 'fn' },
  ],
});
const data = (id: string, name: string, n: string): Allocation => ({ id, state: 'live', cells: [{ name, bytes: 8, text: n }] });
const boxed = (name: string, alloc: string, table: string): Local => value(name, 'Box<dyn Shape>', [
  { name: 'data', bytes: 8, to: { alloc }, via: 'owner' },
  { name: 'vtable', bytes: 8, to: { alloc: table }, via: 'shared' },
]);

const VC = vtable('vtable Circle', '8');
const VS = vtable('vtable Square', '8');
const A = data('A', 'r', '2.0');
const B = data('B', 'side', '3.0');
const c = boxed('c', 'A', 'vtable Circle');
const s = boxed('s', 'B', 'vtable Square');

const boxes = trace('Box<dyn Shape>', `${types}
fn main() {
    let c: Box<dyn Shape> = Box::new(Circle { r: 2.0 });
    let s: Box<dyn Shape> = Box::new(Square { side: 3.0 });
    println!("{} {}", c.area(), s.area());
}`, [
  step(9, { main: [] }, [], 'main starts. It has no variables yet.'),
  step(10, { main: [c] }, [A, VC],
    'The Circle goes on the heap. c holds two addresses: the Circle, and the vtable of Circle for Shape.'),
  step(11, { main: [c, s] }, [A, VC, B, VS],
    's has the same type as c, but its second address leads to the vtable of Square.'),
  step(12, { main: [c, s] }, [A, VC, B, VS],
    'c.area() looks up area in the vtable of c and calls the area of Circle. s.area() finds the area of Square.', '12 9'),
  step(13, { main: [gone(c), gone(s)] }, [freed(A), VC, freed(B), VS],
    's, then c, is dropped. Each box calls drop from its vtable and frees its shape. The vtables stay.', '12 9'),
], caveat);

const circle = value('circle', 'Circle', [{ name: 'r', bytes: 8, text: '2.0' }]);
const shape = value('shape', '&dyn Shape', [
  { name: 'data', bytes: 8, to: { local: 'circle' }, via: 'shared' },
  { name: 'vtable', bytes: 8, to: { alloc: 'vtable Circle' }, via: 'shared' },
]);
const borrowed = trace('&dyn Shape', `${types}
fn main() {
    let circle = Circle { r: 2.0 };
    let shape: &dyn Shape = &circle;
    println!("{}", shape.area());
}`, [
  step(9, { main: [] }, [VC], 'main starts. The vtable of Circle is already in the program.'),
  step(10, { main: [circle] }, [VC], 'A Circle on the stack: one f64, 8 bytes.'),
  step(11, { main: [circle, shape] }, [VC],
    'shape is a reference with two addresses: the Circle on the stack, and the vtable. Nothing goes on the heap.'),
  step(12, { main: [circle, shape] }, [VC], 'shape.area() follows the vtable to the area of Circle.', '12'),
  step(13, { main: [gone(circle), gone(shape)] }, [VC], 'Both are dropped. A reference frees nothing, and there was no heap memory.', '12'),
], caveat);

export const traces = [boxes, borrowed];
