// Facts from real builds with rustc 1.100.1 (debug): nm for the copies, size_of for the sizes.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: 'Static: copies', code: 'fn print_static<S: Shape>(s: &S) {\n    println!("{}", s.area());\n}\n\nprint_static(&c);\nprint_static(&q);', mark: ['S: Shape'], title: 'Two copies in the program', result: 'main::print_static::<main::Circle>\nmain::print_static::<main::Square>', say: 'One copy per type. Inside each copy, the call to area goes straight to the one for that type.' },
  { name: 'Dynamic: copies', code: 'fn print_dynamic(s: &dyn Shape) {\n    println!("{}", s.area());\n}\n\nprint_dynamic(&c);\nprint_dynamic(&q);', mark: ['&dyn Shape'], title: 'One function in the program', result: 'main::print_dynamic', say: 'One function for every shape. Each call to area first reads its address from the vtable.' },
  { name: 'Static: one type per list', code: 'fn total<S: Shape>(list: &[S]) -> f64 { /* ... */ }\n\nlet list = vec![Circle { r: 1.0 }, Square { side: 2.0 }];', mark: ['Square { side: 2.0 }'], title: 'Does not compile', result: 'error[E0308]: mismatched types\n  expected `Circle`, found `Square`', say: 'S is one type for the whole slice. A list of Circle cannot hold a Square.' },
  { name: 'Dynamic: mixed list', code: 'let shapes: Vec<Box<dyn Shape>> = vec![\n    Box::new(Circle { r: 1.0 }),\n    Box::new(Square { side: 2.0 }),\n];', mark: ['Box<dyn Shape>'], title: 'Works', result: '7', say: 'Each element is a 16-byte fat pointer to its own shape on the heap. The total area is 3 + 4.' },
];
