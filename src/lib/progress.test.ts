import assert from 'node:assert/strict';
import { test } from 'node:test';
import { complete, KEY, read, reopen, start } from './progress.ts';

const store = (text?: string) => {
  const data = new Map<string, string>(text === undefined ? [] : [[KEY, text]]);
  return { data, getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
};

test('completing keeps the start date and the first completion date', () => {
  const s = store();
  start(s, 'rust/own-03', '2026-01-01T00:00:00Z');
  complete(s, 'rust/own-03', '2026-01-02T00:00:00Z');
  complete(s, 'rust/own-03', '2026-01-03T00:00:00Z');
  assert.deepEqual(read(s).lessons['rust/own-03'], { startedAt: '2026-01-01T00:00:00Z', completedAt: '2026-01-02T00:00:00Z' });
  assert.equal(read(s).last?.at, '2026-01-03T00:00:00Z');
});

test('reopening removes only the completion', () => {
  const s = store();
  complete(s, 'rust/own-03', '2026-01-02T00:00:00Z');
  reopen(s, 'rust/own-03', '2026-01-04T00:00:00Z');
  assert.deepEqual(read(s).lessons['rust/own-03'], { startedAt: '2026-01-02T00:00:00Z' });
});

test('data that cannot be read is backed up, not lost', () => {
  for (const bad of ['{', '[]', 'null', '{"version":2,"lessons":{}}', '{"version":1,"lessons":{"rust/own-03":{}}}',
    '{"version":1,"lessons":{},"last":{"lesson":"//evil.example","at":"2026-01-01"}}']) {
    const s = store(bad);
    assert.deepEqual(read(s), { version: 1, lessons: {} });
    assert.equal(s.data.get(`${KEY}.backup`), bad);
  }
});
