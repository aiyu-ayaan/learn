// Results from real runs with Python 3.14.6.
import { step, trace, int } from '../../../../programming/rust/memory.ts';
import { name, object } from '../../../../programming/names.ts';

const caveat = 'This is a simplified illustration. A pair such as THE, 3 stands in for the key and value vectors of a token. A small number is drawn inside its slot, but in Python it is an object that the slot refers to.';
const T = object('T', ['the', 'cat', 'sat', 'on'], 3);
const pairs = ['THE,3', 'CAT,3', 'SAT,3', 'ON,2'];
const C = (n: number) => (n ? object('C', pairs.slice(0, n), 6) : { id: 'C', state: 'live' as const, cells: [{ bytes: 6 }] });
const withCache = (n: number, computed: number) => ({ main: [name('tokens', 'T'), name('cache', 'C'), int('computed', computed)] });

const cached = `tokens = ['the', 'cat', 'sat', 'on']
cache = []
computed = 0
for t in tokens:
    cache.append((t.upper(), len(t)))
    computed += 1
print(len(cache), computed)`;

const plain = `tokens = ['the', 'cat', 'sat', 'on']
computed = 0
for n in range(1, len(tokens) + 1):
    kv = [(t.upper(), len(t)) for t in tokens[:n]]
    computed += len(kv)
print(computed)`;

const KV = (n: number) => object('KV', pairs.slice(0, n), 6);
const noCache = (computed: number) => ({ main: [name('tokens', 'T'), name('kv', 'KV'), int('computed', computed)] });

export const traces = [
  trace('With a cache', cached, [
    step(3, { main: [name('tokens', 'T'), name('cache', 'C'), int('computed', 0)] }, [T, C(0)], 'The text has four tokens. The cache is empty. Nothing has been computed.'),
    step(6, withCache(1, 1), [T, C(1)], 'The first token needs its key and value. They are computed once and kept in the cache.'),
    step(6, withCache(2, 2), [T, C(2)], 'The second token adds one pair. The first pair is read from the cache, not computed again.'),
    step(6, withCache(3, 3), [T, C(3)], 'One new pair for the third token. computed is 3.'),
    step(6, withCache(4, 4), [T, C(4)], 'One new pair for the fourth token. Four tokens cost four computations.'),
    step(7, withCache(4, 4), [T, C(4)], 'The cache holds 4 pairs, and 4 pairs were computed.', '4 4'),
  ], caveat),
  trace('Without a cache', plain, [
    step(2, { main: [name('tokens', 'T'), int('computed', 0)] }, [T], 'The text has four tokens. Nothing has been computed.'),
    step(5, noCache(1), [T, KV(1)], 'Step 1: a new list of pairs for the first 1 token. computed is 1.'),
    step(5, noCache(3), [T, KV(2)], 'Step 2: the list is made again, for 2 tokens. The first pair is computed a second time. computed is 3.'),
    step(5, noCache(6), [T, KV(3)], 'Step 3: 3 pairs, 3 computations, and the first pair for the third time. computed is 6.'),
    step(5, noCache(10), [T, KV(4)], 'Step 4: all 4 pairs once more. computed is 10, against 4 with a cache.'),
    step(6, noCache(10), [T, KV(4)], 'Ten computations for four tokens.', '10'),
  ], caveat),
];
