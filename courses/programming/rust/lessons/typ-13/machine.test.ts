import assert from 'node:assert/strict';
import test from 'node:test';
import { next, type Action, type Machine } from './machine.ts';

const run = (...actions: Action[]) => actions.reduce<Machine>(next, { state: 'Ready' });

// The same cases as the two Rust tests in the lesson.
test('buys a juice', () => {
  const sold = run({ type: 'Insert', coin: 200 }, { type: 'Insert', coin: 100 }, { type: 'Choose', item: 'Juice' });
  assert.deepEqual(sold, { state: 'Sold', item: 'Juice', change: 50 });
  assert.deepEqual(next(sold, { type: 'Take' }), { state: 'Ready' });
});
test('ignores what makes no sense', () => {
  assert.deepEqual(run({ type: 'Choose', item: 'Water' }), { state: 'Ready' });
  assert.deepEqual(run({ type: 'Insert', coin: 100 }, { type: 'Choose', item: 'Juice' }), { state: 'Paid', sum: 100 });
});
