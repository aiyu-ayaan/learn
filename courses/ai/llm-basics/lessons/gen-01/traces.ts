// Results from real runs with Python 3.14.6. Numbers in the picture are rounded.
import { step, trace } from '../../../../programming/rust/memory.ts';
import { name, object } from '../../../../programming/names.ts';

const caveat = 'This is a simplified illustration. Numbers are rounded to the places shown. A small number is drawn inside its slot, but in Python it is an object that the slot refers to. The scores here are made up. A real model has one for every token in its vocabulary.';
const source = `import math

tokens = ['cat', 'dog', 'car']
logits = [2.0, 1.0, 0.1]
exps = [math.exp(x) for x in logits]
total = sum(exps)
probs = [e / total for e in exps]
print([round(e, 2) for e in exps])
print([round(p, 3) for p in probs])
print(round(sum(probs), 3))`;

const ids: Record<string, string> = { tokens: 'T', logits: 'L', exps: 'E', total: 'S', probs: 'P' };
const at = (...n: string[]) => ({ main: n.map((x) => name(x, ids[x])) });
const T = object('T', ['cat', 'dog', 'car'], 3);
const L = object('L', [2.0, 1.0, 0.1], 4);
const E = object('E', [7.39, 2.72, 1.11], 4);
const S = object('S', [11.21], 5);
const P = object('P', [0.659, 0.242, 0.099], 5);

export const traces = [
  trace('Scores to probabilities', source, [
    step(4, at('tokens', 'logits'), [T, L], 'The model gave each token a score, called a logit. A bigger score means a better fit. The scores can be any number, even negative.'),
    step(5, at('tokens', 'logits', 'exps'), [T, L, E], 'exp makes every score positive. The biggest score becomes much bigger than the rest.'),
    step(6, at('tokens', 'logits', 'exps', 'total'), [T, L, E, S], 'total is the sum of the three exps.'),
    step(7, at('tokens', 'logits', 'exps', 'total', 'probs'), [T, L, E, S, P], 'Each exp divided by total is a probability: between 0 and 1.'),
    step(10, at('tokens', 'logits', 'exps', 'total', 'probs'), [T, L, E, S, P], 'The probabilities add up to 1. cat has the biggest share, 0.659.', '[7.39, 2.72, 1.11]\n[0.659, 0.242, 0.099]\n1.0'),
  ], caveat),
];
