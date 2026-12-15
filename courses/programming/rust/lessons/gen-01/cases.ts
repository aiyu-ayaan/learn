// Output printed by a real run with rustc 1.100.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: 'largest(&[3, 9, 4])', code: 'fn largest<T: PartialOrd + Copy>(list: &[T]) -> T', mark: ['T'], title: 'T = i32', result: '9', say: 'The list holds i32 values, so the compiler fills in i32 for every T: the list is &[i32], and the result is an i32.' },
  { name: 'largest(&[0.5, -2.0])', code: 'fn largest<T: PartialOrd + Copy>(list: &[T]) -> T', mark: ['T'], title: 'T = f64', result: '0.5', say: 'The same function, now with f64. You wrote it once. The compiler works out T at each call.' },
  { name: "largest(&['r', 'u', 's', 't'])", code: 'fn largest<T: PartialOrd + Copy>(list: &[T]) -> T', mark: ['T'], title: 'T = char', result: 'u', say: 'Characters can be compared too, so char fits. u comes last in the alphabet of these four.' },
  { name: 'Point { x: 1, y: 2 }', code: 'struct Point<T> {\n    x: T,\n    y: T,\n}', mark: ['T'], title: 'Point<i32>', result: 'Point { x: 1, y: 2 }', say: 'A struct can have a type parameter too. Both fields have type T, so both are i32 here.' },
  { name: 'Point { x: 1.5, y: 0.25 }', code: 'struct Point<T> {\n    x: T,\n    y: T,\n}', mark: ['T'], title: 'Point<f64>', result: 'Point { x: 1.5, y: 0.25 }', say: 'The same struct with f64. Point<i32> and Point<f64> are two different types.' },
];
