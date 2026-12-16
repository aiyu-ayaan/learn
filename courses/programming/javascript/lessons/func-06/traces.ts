// Results from real runs with Node v26.9.0.
import { name, object } from '../../../names.ts';
import { gone, step, trace, value } from '../../../rust/memory.ts';

const num = (n: string, text: string) => value(n, '', [{ bytes: 8, text }]);
const caveat = 'This is a simplified illustration. The closure environment lives on the heap as long as any returned function can reach it.';

export const traces = [
  trace('One counter', `function makeCounter() {
  let count = 0;
  return function () {
    count += 1;
    return count;
  };
}
const next = makeCounter();
console.log(next());
console.log(next());`, [
    step(8, { main: [] }, [], 'main calls makeCounter().'),
    step(2, { main: [], makeCounter: [name('count', 'cell')] }, [object('cell', ['count: 0'])], 'makeCounter creates count = 0 in a closure cell.'),
    step(8, { main: [name('next', 'fn')], makeCounter: [gone(num('count', '0'))] }, [object('cell', ['count: 0']), object('fn', ['() => count += 1'])], 'makeCounter returns. Its stack frame is popped, but the cell stays alive for next.'),
    step(4, { main: [name('next', 'fn')], next: [] }, [object('cell', ['count: 1']), object('fn', ['() => count += 1'])], 'next() runs, reads the kept cell, and updates count to 1.'),
    step(9, { main: [name('next', 'fn')] }, [object('cell', ['count: 1']), object('fn', ['() => count += 1'])], 'First call returns 1.', '1'),
    step(4, { main: [name('next', 'fn')], next: [] }, [object('cell', ['count: 2']), object('fn', ['() => count += 1'])], 'Second call updates the same cell to 2.', '1'),
    step(10, { main: [name('next', 'fn')] }, [object('cell', ['count: 2']), object('fn', ['() => count += 1'])], 'Second call returns 2.', '1\n2'),
  ], caveat),
  trace('Two counters', `function makeCounter() {
  let count = 0;
  return () => ++count;
}
const a = makeCounter();
const b = makeCounter();
console.log(a(), a(), b());`, [
    step(5, { main: [name('a', 'fnA')] }, [object('cellA', ['count: 0']), object('fnA', ['() => ++count'])], 'First makeCounter() call creates cellA (count: 0) for a.'),
    step(6, { main: [name('a', 'fnA'), name('b', 'fnB')] }, [object('cellA', ['count: 0']), object('fnA', ['() => ++count']), object('cellB', ['count: 0']), object('fnB', ['() => ++count'])], 'Second makeCounter() call creates a separate cellB (count: 0) for b.'),
    step(7, { main: [name('a', 'fnA'), name('b', 'fnB')] }, [object('cellA', ['count: 2']), object('fnA', ['() => ++count']), object('cellB', ['count: 1']), object('fnB', ['() => ++count'])], 'a() increments cellA twice (1, 2); b() increments cellB once (1).', '1 2 1'),
  ], caveat),
];
