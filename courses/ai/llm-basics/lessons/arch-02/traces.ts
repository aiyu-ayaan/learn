// Results from real runs with Python 3.14.6. Numbers in the picture are rounded to 2 places.
import { step, trace } from '../../../../programming/rust/memory.ts';
import { name, object } from '../../../../programming/names.ts';
import type { Allocation, Field } from '../../../../../src/lib/trace.ts';

const caveat = 'This is a simplified illustration. The numbers are rounded to two places. Here the keys, values and query are written by hand, and keys and values are the same list. In a real model they come from learned weights, and there are many sets of them at once.';
const source = `import math

tokens = ['the', 'cat', 'sat']
keys = [[0.5, 0.2], [3.0, 1.0], [1.0, 3.0]]
values = keys
query = [2.0, 0.5]

scores = [sum(q * k for q, k in zip(query, key)) / math.sqrt(2) for key in keys]
exps = [math.exp(s) for s in scores]
weights = [e / sum(exps) for e in exps]
output = [sum(w * v[i] for w, v in zip(weights, values)) for i in range(2)]
print([round(s, 2) for s in scores])
print([round(w, 2) for w in weights])
print([round(x, 2) for x in output])`;

const ref = (alloc: string): Field => ({ bytes: 8, to: { alloc }, via: 'shared' });
const T = object('T', ['the', 'cat', 'sat'], 3);
const K = [object('K0', [0.5, 0.2], 3), object('K1', [3.0, 1.0], 3), object('K2', [1.0, 3.0], 3)];
const KS: Allocation = { id: 'KS', state: 'live', cells: [ref('K0'), ref('K1'), ref('K2')] };
const Q = object('Q', [2.0, 0.5], 3);
const SC = object('SC', [0.78, 4.6, 2.47], 4);
const EX = object('EX', [2.18, 99.11, 11.88], 5);
const WT = object('WT', [0.02, 0.88, 0.1], 4);
const OUT = object('OUT', [2.74, 1.19], 4);

const at = (...n: string[]) => ({ main: n.map((x) => name(x, { tokens: 'T', keys: 'KS', values: 'KS', query: 'Q', scores: 'SC', exps: 'EX', weights: 'WT', output: 'OUT' }[x]!)) });
const base = [T, KS, ...K];

export const traces = [
  trace('One token looks at three', source, [
    step(6, at('tokens', 'keys', 'values', 'query'), [...base, Q], 'Three tokens, each with a key and a value. The query is what the current token is looking for. values is the same list as keys.'),
    step(8, at('tokens', 'keys', 'values', 'query', 'scores'), [...base, Q, SC], 'Each score is the dot product of the query and a key, divided by the square root of 2, the length of a vector. The key of cat scores highest.'),
    step(9, at('tokens', 'keys', 'values', 'query', 'scores', 'exps'), [...base, Q, SC, EX], 'exp of each score makes every number positive. Bigger scores get much bigger.'),
    step(10, at('tokens', 'keys', 'values', 'query', 'scores', 'exps', 'weights'), [...base, Q, SC, EX, WT], 'Each exp is divided by their sum, so the weights add up to 1. This is the softmax. cat gets 0.88 of the attention.'),
    step(11, at('tokens', 'keys', 'values', 'query', 'scores', 'exps', 'weights', 'output'), [...base, Q, SC, EX, WT, OUT], 'The output is the values added up, each times its weight. It is mostly the value of cat.'),
    step(14, at('tokens', 'keys', 'values', 'query', 'scores', 'exps', 'weights', 'output'), [...base, Q, SC, EX, WT, OUT], 'The three lines show the scores, the weights and the output.', '[0.78, 4.6, 2.47]\n[0.02, 0.88, 0.1]\n[2.74, 1.19]'),
  ], caveat),
];
