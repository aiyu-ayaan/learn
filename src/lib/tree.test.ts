import assert from 'node:assert/strict';
import { test } from 'node:test';
import { placeTree, ROW } from './tree.ts';

test('keeps every lesson inside the tree, and never puts two on one place', () => {
  const counts = [7, 7, 19, 16, 1, 13, 17, 11];
  const { height, branches } = placeTree(counts);
  assert.deepEqual(branches.map((b) => b.rows.length), counts);
  for (const side of ['left', 'right']) {
    const rows = branches.filter((b) => b.side === side).flatMap((b) => b.rows);
    assert.ok(rows.length > 0);
    assert.ok(rows[0] >= ROW / 2 && rows.at(-1)! <= height - ROW / 2);
    rows.slice(1).forEach((y, i) => assert.ok(y - rows[i] >= ROW));
  }
});
