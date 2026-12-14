import assert from 'node:assert/strict';
import test from 'node:test';
import { add, exact, print, store } from './floats.ts';

// Expected values were printed by Rust 1.100.1.
test('matches the output of Rust', () => {
  assert.equal(print(add(0.1, 0.2, 'f64'), 'f64'), '0.30000000000000004');
  assert.equal(exact(0.1), '0.1000000000000000055511151231257827021181583404541015625');
  assert.equal(print(add(store(1.1, 'f32'), store(2.2, 'f32'), 'f32'), 'f32'), '3.3000002');
  assert.equal(exact(store(0.1, 'f32')), '0.100000001490116119384765625');
  assert.equal(print(add(19.99, 5.01, 'f64'), 'f64'), '25');
});
