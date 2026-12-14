import assert from 'node:assert/strict';
import test from 'node:test';
import { calculate, max, min } from './integers.ts';

// Expected values were printed by Rust 1.100.1.
test('matches the output of Rust', () => {
  assert.deepEqual(calculate('u8', 250n, 'add', 10n), { exact: 260n, fits: false, wrapped: 4n, saturated: 255n });
  assert.deepEqual(calculate('i8', -128n, 'sub', 1n), { exact: -129n, fits: false, wrapped: 127n, saturated: -128n });
  assert.deepEqual(calculate('u8', 100n, 'mul', 2n), { exact: 200n, fits: true, wrapped: 200n, saturated: 200n });
  assert.equal(max('i128'), 170141183460469231731687303715884105727n);
  assert.equal(min('i32'), -2147483648n);
});
