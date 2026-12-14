import assert from 'node:assert/strict';
import test from 'node:test';
import { bytes, cast } from './cast.ts';

// Expected values were printed by Rust 1.100.1.
test('matches the output of Rust', () => {
  assert.equal(cast({ type: 'i32', value: 300n }, 'u8'), 44n);
  assert.equal(cast({ type: 'i32', value: -1n }, 'u32'), 4294967295n);
  assert.equal(cast({ type: 'u8', value: 200n }, 'i8'), -56n);
  assert.equal(cast({ type: 'f64', value: 3.99 }, 'i8'), 3n);
  assert.equal(cast({ type: 'f64', value: -5.5 }, 'u8'), 0n);
  assert.equal(cast({ type: 'f64', value: 1e30 }, 'i64'), 9223372036854775807n);
  assert.equal(cast({ type: 'f64', value: NaN }, 'u32'), 0n);
  assert.deepEqual(bytes(300n, 'i32'), ['2C', '01', '00', '00']);
});
