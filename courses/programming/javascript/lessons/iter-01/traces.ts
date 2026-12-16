// Results from real runs with Node v26.9.0.
import { gone, step, trace, value } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const caveat = 'This is a simplified illustration. Engines store array iterators and closures in their own internal slots.';
const A = object('A', ["'a'", "'b'"], 2);
const num = (n: string, text: string) => value(n, '', [{ bytes: 4, text }]);
const bool = (n: string, text: string) => value(n, '', [{ bytes: 1, text }]);

export const traces = [
  trace('Manual next()', `const it = ['a', 'b'][Symbol.iterator]();
console.log(it.next().value);
console.log(it.next().value);
console.log(it.next().done);`, [
    step(1, { main: [name('it', 'I')] }, [A, object('I', ['index: 0'], 4)], 'Symbol.iterator creates an iterator pointing at index 0 of the array.'),
    step(2, { main: [name('it', 'I')] }, [A, object('I', ['index: 1'], 4)], "next() returns { value: 'a', done: false } and advances index to 1.", 'a'),
    step(3, { main: [name('it', 'I')] }, [A, object('I', ['index: 2'], 4)], "next() returns { value: 'b', done: false } and advances index to 2.", 'a\nb'),
    step(4, { main: [name('it', 'I')] }, [A, object('I', ['index: 2'], 4)], 'Nothing is left, so next() returns { value: undefined, done: true }.', 'a\nb\ntrue'),
  ], caveat),
  trace('for...of on a custom iterable', `const range = {
  from: 1, to: 2,
  [Symbol.iterator]() {
    let cur = this.from;
    return {
      next: () => cur <= this.to
        ? { value: cur++, done: false }
        : { value: undefined, done: true },
    };
  },
};
for (const n of range) {
  console.log(n);
}`, [
    step(1, { main: [name('range', 'R')] }, [object('R', ['from: 1', 'to: 2'], 4)], 'range is a plain object with a [Symbol.iterator] method.'),
    step(12, { main: [name('range', 'R'), num('n', '1')] }, [object('R', ['from: 1', 'to: 2'], 4), object('I', ['cur: 2'], 4)], 'for...of calls [Symbol.iterator]() once, then next() gives 1 and cur becomes 2.'),
    step(13, { main: [name('range', 'R'), num('n', '1')] }, [object('R', ['from: 1', 'to: 2'], 4), object('I', ['cur: 2'], 4)], 'The loop body prints n.', '1'),
    step(12, { main: [name('range', 'R'), num('n', '2')] }, [object('R', ['from: 1', 'to: 2'], 4), object('I', ['cur: 3'], 4)], 'next() gives 2 and cur becomes 3.', '1'),
    step(13, { main: [name('range', 'R'), num('n', '2')] }, [object('R', ['from: 1', 'to: 2'], 4), object('I', ['cur: 3'], 4)], 'The loop body prints n.', '1\n2'),
    step(12, { main: [name('range', 'R'), gone(num('n', '2'))] }, [object('R', ['from: 1', 'to: 2'], 4), gone(object('I', ['cur: 3'], 4))], 'next() returns { value: undefined, done: true }. The loop ends and the iterator is gone.', '1\n2'),
  ], caveat),
];
