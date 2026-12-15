import { step, trace } from '../../../rust/memory.ts';
import { name } from '../../../names.ts';
import type { Allocation, Field } from '../../../../../src/lib/trace.ts';

const caveat = 'This is a simplified illustration. A dict is drawn as a row of entries, each with its key and its value. The table of slots from the lesson on how a dict finds a key is not drawn, and small numbers are drawn inside their cell.';
const num = (key: string, n: number): Field => ({ name: key, bytes: 8, text: String(n) });
const ref = (key: string, alloc: string): Field => ({ name: key, bytes: 8, to: { alloc }, via: 'shared' });
const dict = (id: string, cells: Field[], extra: Partial<Allocation> = {}): Allocation => ({ id, state: 'live', cells, ...extra });
const list = (id: string, ...n: number[]): Allocation => ({ id, state: 'live', cells: n.map((x) => ({ bytes: 8, text: String(x) })) });
/** A view holds one reference: to its dict. */
const view = (id: string, of: string): Allocation => ({ id, state: 'live', cells: [{ name: 'of', bytes: 8, to: { alloc: of }, via: 'shared' }] });

export const traces = [
  trace('A view stays live', `d = {'a': 1}
keys = d.keys()
d['b'] = 2
print(list(keys))`, [
    step(1, { main: [name('d', 'D')] }, [dict('D', [num("'a'", 1)])], 'A dict with one entry.'),
    step(2, { main: [name('d', 'D'), name('keys', 'V')] }, [dict('D', [num("'a'", 1)]), view('V', 'D')], 'keys() makes no list of keys. It makes a view, which refers to the dict.'),
    step(3, { main: [name('d', 'D'), name('keys', 'V')] }, [dict('D', [num("'a'", 1), num("'b'", 2)]), view('V', 'D')], 'The dict gets a second entry. The view is not touched, but it looks at the dict.'),
    step(4, { main: [name('d', 'D'), name('keys', 'V')] }, [dict('D', [num("'a'", 1), num("'b'", 2)]), view('V', 'D')], 'list(keys) reads the dict now, so it sees both keys.', "['a', 'b']"),
  ], caveat),
  trace('setdefault', `groups = {}
groups.setdefault('x', []).append(1)
groups.setdefault('x', []).append(2)
print(groups)`, [
    step(1, { main: [name('groups', 'G')] }, [dict('G', [{ bytes: 8, text: 'empty' }])], 'An empty dict. It has no entries yet.'),
    step(2, { main: [name('groups', 'G')] }, [dict('G', [ref("'x'", 'L')]), list('L', 1)], "'x' is missing, so setdefault stores a new empty list under it and returns that list. append puts 1 in it."),
    step(3, { main: [name('groups', 'G')] }, [dict('G', [ref("'x'", 'L')]), list('L', 1, 2)], "'x' is there now. setdefault returns the list that is already stored. The new [] that was passed in is thrown away. append adds the 2."),
    step(4, { main: [name('groups', 'G')] }, [dict('G', [ref("'x'", 'L')]), list('L', 1, 2)], 'One list under one key.', "{'x': [1, 2]}"),
  ], caveat),
  trace('a | {} is shallow', `a = {'x': [1]}
b = a | {}
b['x'].append(2)
print(a)`, [
    step(1, { main: [name('a', 'A')] }, [dict('A', [ref("'x'", 'L')]), list('L', 1)], 'A dict whose value is a list.'),
    step(2, { main: [name('a', 'A'), name('b', 'B')] }, [dict('A', [ref("'x'", 'L')]), list('L', 1), dict('B', [ref("'x'", 'L')], { copiedFrom: 'A' })], 'The merge makes a new dict. It copies the references, not the lists behind them.'),
    step(3, { main: [name('a', 'A'), name('b', 'B')] }, [dict('A', [ref("'x'", 'L')]), list('L', 1, 2), dict('B', [ref("'x'", 'L')])], 'append changes the one list that both dicts refer to.'),
    step(4, { main: [name('a', 'A'), name('b', 'B')] }, [dict('A', [ref("'x'", 'L')]), list('L', 1, 2), dict('B', [ref("'x'", 'L')])], 'a shows the change.', "{'x': [1, 2]}"),
  ], caveat),
];
