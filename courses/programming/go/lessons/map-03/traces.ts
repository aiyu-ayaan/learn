// Results from real runs with go1.22.2.
import { step, trace, value } from '../../../rust/memory.ts';

const caveat = 'One square is one byte, on a 64-bit computer. This is an illustration: a map variable holds a pointer to a runtime map header on the heap.';
const mapPtr = (n: string, alloc: string, extra = {}) =>
  value(n, 'map[string]int', [{ name: 'ptr', bytes: 8, to: { alloc }, via: 'shared' }], extra);
const heapMap = (id: string, entries: [string, string][]) => ({
  id,
  state: 'live' as const,
  cells: entries.map(([k, v]) => ({ name: k, bytes: 8, text: v })),
});

export const traces = [
  trace('Pass a map', `func addGuest(m map[string]int) {
	m["guest"] = 0
}

func main() {
	scores := map[string]int{"ada": 10}
	addGuest(scores)
	fmt.Println(len(scores), scores["guest"])
}`, [
    step(6, { main: [mapPtr('scores', 'M1')] }, [heapMap('M1', [['ada', '10']])], 'scores holds an 8-byte pointer to the map on the heap.'),
    step(1, { main: [mapPtr('scores', 'M1')], addGuest: [mapPtr('m', 'M1', { copiedFrom: 'scores' })] }, [heapMap('M1', [['ada', '10']])], 'Calling addGuest copies the 8-byte pointer into m. Both point to the same map.'),
    step(2, { main: [mapPtr('scores', 'M1')], addGuest: [mapPtr('m', 'M1')] }, [heapMap('M1', [['ada', '10'], ['guest', '0']])], 'Writing through m updates the shared map.'),
    step(8, { main: [mapPtr('scores', 'M1')] }, [heapMap('M1', [['ada', '10'], ['guest', '0']])], 'addGuest returns, and scores sees the new "guest" entry.', '2 0'),
  ], caveat),
  trace('Reassign the parameter', `func reset(m map[string]int) {
	m = map[string]int{"new": 1}
}

func main() {
	scores := map[string]int{"ada": 10}
	reset(scores)
	fmt.Println(len(scores), scores["ada"])
}`, [
    step(6, { main: [mapPtr('scores', 'M1')] }, [heapMap('M1', [['ada', '10']])], 'scores points to the original map.'),
    step(1, { main: [mapPtr('scores', 'M1')], reset: [mapPtr('m', 'M1', { copiedFrom: 'scores' })] }, [heapMap('M1', [['ada', '10']])], 'm receives a copy of the pointer.'),
    step(2, { main: [mapPtr('scores', 'M1')], reset: [mapPtr('m', 'M2')] }, [heapMap('M1', [['ada', '10']]), heapMap('M2', [['new', '1']])], 'm = ... points m at a brand-new map. scores is untouched.'),
    step(8, { main: [mapPtr('scores', 'M1')] }, [heapMap('M1', [['ada', '10']])], 'reset is over, and scores still has its original entry.', '1 10'),
  ], caveat),
  trace('Copy with maps.Clone', `import "maps"

func main() {
	a := map[string]int{"ada": 10}
	b := maps.Clone(a)
	b["ada"] = 99
	fmt.Println(a["ada"], b["ada"])
}`, [
    step(4, { main: [mapPtr('a', 'M1')] }, [heapMap('M1', [['ada', '10']])], 'a points to the first map.'),
    step(5, { main: [mapPtr('a', 'M1'), mapPtr('b', 'M2')] }, [heapMap('M1', [['ada', '10']]), heapMap('M2', [['ada', '10']])], 'maps.Clone allocates a second map and copies every key and value into it.'),
    step(6, { main: [mapPtr('a', 'M1'), mapPtr('b', 'M2')] }, [heapMap('M1', [['ada', '10']]), heapMap('M2', [['ada', '99']])], 'Changing b leaves a alone.'),
    step(7, { main: [mapPtr('a', 'M1'), mapPtr('b', 'M2')] }, [heapMap('M1', [['ada', '10']]), heapMap('M2', [['ada', '99']])], 'The two maps are independent.', '10 99'),
  ], caveat),
];
