import assert from 'node:assert/strict';
import { test } from 'node:test';
import { layout } from './layout.ts';
import { traces } from '../../courses/programming/rust/lessons/own-03/traces.ts';

const [move, borrow, clone] = traces;

test('a move keeps the heap card in place and passes the owner tab to s2', () => {
  const before = layout(move.steps[1]);
  const after = layout(move.steps[2]);
  assert.deepEqual([after.heap[0].x, after.heap[0].y], [before.heap[0].x, before.heap[0].y]);
  assert.equal(before.tabs[0].id, after.tabs[0].id);
  assert.ok(after.tabs[0].y > before.tabs[0].y);
  assert.equal(after.tabs.length, 1);
});

test('a String is 24 bytes: three full words', () => {
  const [s1] = layout(move.steps[1]).locals;
  assert.equal(s1.w * s1.h, 24);
});

test('a borrow covers its target and adds no owner', () => {
  const l = layout(borrow.steps[2]);
  assert.equal(l.covers.length, 1);
  assert.equal(l.tabs.length, 1);
});

test('a clone has two owners and two allocations', () => {
  const l = layout(clone.steps[2]);
  assert.equal(l.tabs.length, 2);
  assert.equal(l.heap.length, 2);
});

test('every step points at a real line, and freed memory has no owner', () => {
  for (const trace of traces)
    for (const step of trace.steps) {
      assert.ok(step.line >= 1 && step.line <= trace.source.split('\n').length);
      const l = layout(step);
      const live = l.heap.filter((h) => h.alloc.state === 'live').length;
      assert.equal(l.tabs.length, live);
    }
});

test('two readers share one label, and the newest writer replaces the older one', async () => {
  const { ref, string } = await import('../../courses/programming/rust/memory.ts');
  const by = (via: 'shared' | 'mut') => layout({
    line: 1, note: '', heap: [{ id: 'A', state: 'live', cells: [{ bytes: 1, text: 'h' }] }],
    frames: [{ name: 'main', locals: [string('s', 'A', 1), ref('a', '&String', 's', via), ref('b', '&String', 's', via)] }],
  }).covers.map((c) => c.by);
  assert.deepEqual(by('shared'), ['a, b']);
  assert.deepEqual(by('mut'), ['b']);
});
