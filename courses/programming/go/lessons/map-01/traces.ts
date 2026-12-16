// Results from real runs with go1.22.2.
import { step, trace, value } from '../../../rust/memory.ts';

const caveat = 'One square is one byte, on a 64-bit computer. This is an illustration: a Go map stores its header and buckets on the heap.';
const int = (n: string, text?: string) => value(n, 'int', [{ bytes: 8, text }]);
const boolVal = (n: string, text: string) => value(n, 'bool', [{ bytes: 1, text }]);
const mapPtr = (n: string, alloc?: string) =>
  value(n, 'map[string]int', [
    alloc
      ? { name: 'ptr', bytes: 8, to: { alloc }, via: 'shared' }
      : { name: 'ptr', bytes: 8, text: 'nil' },
  ]);
const bucket = (entries: [string, string][]) => ({
  id: 'M',
  state: 'live' as const,
  cells: entries.length
    ? entries.map(([k, v]) => ({ name: k, bytes: 8, text: v }))
    : [{ name: 'empty', bytes: 8, text: '-' }],
});

export const traces = [
  trace('Literal and ok', `scores := map[string]int{"ada": 10, "bob": 0}
a, okA := scores["bob"]
b, okB := scores["cal"]
fmt.Println(a, okA, b, okB)`, [
    step(1, { main: [mapPtr('scores', 'M')] }, [bucket([['ada', '10'], ['bob', '0']])], 'scores points to a map with two entries: "ada" is 10 and "bob" is 0.'),
    step(2, { main: [mapPtr('scores', 'M'), int('a', '0'), boolVal('okA', 'true')] }, [bucket([['ada', '10'], ['bob', '0']])], '"bob" is in the map, so a is 0 and okA is true.'),
    step(3, { main: [mapPtr('scores', 'M'), int('a', '0'), boolVal('okA', 'true'), int('b', '0'), boolVal('okB', 'false')] }, [bucket([['ada', '10'], ['bob', '0']])], '"cal" is missing, so b gets the zero value 0 and okB is false.'),
    step(4, { main: [mapPtr('scores', 'M'), int('a', '0'), boolVal('okA', 'true'), int('b', '0'), boolVal('okB', 'false')] }, [bucket([['ada', '10'], ['bob', '0']])], 'Only ok tells "bob" (0, present) apart from "cal" (0, missing).', '0 true 0 false'),
  ], caveat),
  trace('make, write and delete', `scores := make(map[string]int)
scores["ada"] = 10
scores["ada"] = 12
delete(scores, "ada")
fmt.Println(len(scores), scores["ada"])`, [
    step(1, { main: [mapPtr('scores', 'M')] }, [bucket([])], 'make creates an empty map on the heap. It is ready for writes.'),
    step(2, { main: [mapPtr('scores', 'M')] }, [bucket([['ada', '10']])], 'Writing "ada" adds a new entry.'),
    step(3, { main: [mapPtr('scores', 'M')] }, [bucket([['ada', '12']])], 'Writing the same key replaces its value.'),
    step(4, { main: [mapPtr('scores', 'M')] }, [bucket([])], 'delete removes "ada" from the map.'),
    step(5, { main: [mapPtr('scores', 'M')] }, [bucket([])], 'len is 0, and reading "ada" now gives 0.', '0 0'),
  ], caveat),
  trace('Reading a nil map', `var scores map[string]int
v, ok := scores["ada"]
fmt.Println(v, ok, len(scores))`, [
    step(1, { main: [mapPtr('scores')] }, [], 'var scores starts as nil. No map exists on the heap yet.'),
    step(2, { main: [mapPtr('scores'), int('v', '0'), boolVal('ok', 'false')] }, [], 'Reading a nil map is safe: v is 0 and ok is false.'),
    step(3, { main: [mapPtr('scores'), int('v', '0'), boolVal('ok', 'false')] }, [], 'len of a nil map is 0.', '0 false 0'),
  ], caveat),
];
