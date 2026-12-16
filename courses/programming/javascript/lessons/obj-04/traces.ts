// Results from real runs with Node v26.9.0.
import { step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const caveat = 'This is a simplified illustration. Instance methods live on Counter.prototype, which is not drawn in the heap.';

export const traces = [
  trace('Two instances', `class Counter {
  constructor(start) {
    this.count = start;
  }
  inc() {
    this.count += 1;
  }
}
const a = new Counter(1);
const b = new Counter(1);
a.inc();
console.log(a.count, b.count);`, [
    step(9, { main: [name('a', 'A')] }, [object('A', ['count: 1'], 5)], 'new Counter(1) creates an object on the heap and runs constructor with this = A.'),
    step(10, { main: [name('a', 'A'), name('b', 'B')] }, [object('A', ['count: 1'], 5), object('B', ['count: 1'], 5)], 'new Counter(1) creates a second, separate object B.'),
    step(6, { main: [name('a', 'A'), name('b', 'B')], 'a.inc': [name('this', 'A')] }, [object('A', ['count: 2'], 5), object('B', ['count: 1'], 5)], 'a.inc() runs with this pointing to A, updating A.count to 2.'),
    step(12, { main: [name('a', 'A'), name('b', 'B')] }, [object('A', ['count: 2'], 5), object('B', ['count: 1'], 5)], 'a.count is 2 and b.count is still 1.', '2 1'),
  ], caveat),
  trace('Class field', `class User {
  role = 'member';
  constructor(name) {
    this.name = name;
  }
}
const u = new User('Ana');
console.log(u.name, u.role);`, [
    step(2, { main: [name('u', 'U')] }, [object('U', ["role: 'member'"], 6)], 'Class fields run first for each new instance, setting role on U.'),
    step(4, { main: [name('u', 'U')], constructor: [name('this', 'U')] }, [object('U', ["role: 'member'", "name: 'Ana'"], 6)], 'Then constructor runs and adds name to U.'),
    step(8, { main: [name('u', 'U')] }, [object('U', ["role: 'member'", "name: 'Ana'"], 6)], 'u has both its field and the property set in constructor.', 'Ana member'),
  ], caveat),
];
