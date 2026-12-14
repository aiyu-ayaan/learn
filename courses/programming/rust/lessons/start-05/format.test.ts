import assert from 'node:assert/strict';
import test from 'node:test';
import { format } from './format.ts';

// Expected values were printed by Rust 1.100.1.
test('matches the output of Rust', () => {
  const o = { align: '', zero: false, width: 0 } as const;
  assert.equal(format(3.14159, { ...o, width: 8, precision: 2 }), '    3.14');
  assert.equal(format('Ana', { ...o, width: 6 }), 'Ana   ');
  assert.equal(format(42, { ...o, width: 5, align: '^' }), ' 42  ');
  assert.equal(format(42, { ...o, width: 6, zero: true, align: '<' }), '000042');
  assert.equal(format('Ana', { ...o, precision: 2 }), 'An');
});
