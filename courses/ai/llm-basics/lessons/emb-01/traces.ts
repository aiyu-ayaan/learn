// Results from real runs with Python 3.14.6.
import { step, trace } from '../../../../programming/rust/memory.ts';
import { name, object } from '../../../../programming/names.ts';
import type { Allocation, Field } from '../../../../../src/lib/trace.ts';

const caveat = 'This is a simplified illustration. The numbers in the table are made up for this lesson, to keep the picture small. A real model learns its table in training, and each vector has hundreds or thousands of numbers.';
const source = `vocab = ['cat', 'dog', 'car']
table = [[0.9, 0.8, 0.1],
         [0.8, 0.9, 0.2],
         [0.1, 0.2, 0.9]]
text = ['cat', 'car']
ids = [vocab.index(w) for w in text]
vectors = [table[i] for i in ids]
print(ids)
print(vectors)`;

const ref = (alloc: string): Field => ({ bytes: 8, to: { alloc }, via: 'shared' });
const refs = (id: string, ...to: string[]): Allocation => ({ id, state: 'live', cells: to.map(ref) });
const V = object('V', ['cat', 'dog', 'car'], 3);
const R = [object('R0', [0.9, 0.8, 0.1], 3), object('R1', [0.8, 0.9, 0.2], 3), object('R2', [0.1, 0.2, 0.9], 3)];
const TB = refs('TB', 'R0', 'R1', 'R2');
const X = object('X', ['cat', 'car'], 3);
const I = object('I', [0, 2], 2);
const VS = refs('VS', 'R0', 'R2');
const main = (...n: string[]) => ({ main: n.map((x) => name(x, { vocab: 'V', table: 'TB', text: 'X', ids: 'I', vectors: 'VS' }[x]!)) });

export const traces = [
  trace('Tokens to vectors', source, [
    step(1, main('vocab'), [V], 'The vocabulary lists the pieces. A piece\'s number is its place: cat is 0, dog is 1, car is 2.'),
    step(4, main('vocab', 'table'), [V, TB, ...R], 'The table has one row for each piece, in the same order. Each row is that piece\'s vector: three numbers.'),
    step(5, main('vocab', 'table', 'text'), [V, TB, ...R, X], 'The text is two pieces, cat and car.'),
    step(6, main('vocab', 'table', 'text', 'ids'), [V, TB, ...R, X, I], 'Each piece is replaced by its number. This is the step of the last lessons.'),
    step(7, main('vocab', 'table', 'text', 'ids', 'vectors'), [V, TB, ...R, X, I, VS], 'Each number picks a row of the table. vectors refers to rows 0 and 2. No row is copied: it is a lookup.'),
    step(9, main('vocab', 'table', 'text', 'ids', 'vectors'), [V, TB, ...R, X, I, VS], 'The model now has a vector for each piece, not letters or ids.', '[0, 2]\n[[0.9, 0.8, 0.1], [0.1, 0.2, 0.9]]'),
  ], caveat),
];
