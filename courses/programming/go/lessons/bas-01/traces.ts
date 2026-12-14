import { step, trace, value } from '../../../rust/memory.ts';

const n = (text: string) => value('n', 'int', [{ bytes: 8, text }]);
const str = (name: string, len: number, alloc?: string) => value(name, 'string', [{ name: 'ptr', bytes: 8, ...(alloc ? { to: { alloc }, via: 'shared' as const } : { text: 'nil' }) }, { name: 'len', bytes: 8, text: String(len) }]);
const hi = { id: 'A', state: 'live' as const, cells: [...'hi'].map((text) => ({ bytes: 1, text })) };
const caveat = 'One square is one byte, on a 64-bit computer. This is an illustration: the letters of a text in the program are stored with the program, not on the heap.';
const ok = value('ok', 'bool', [{ bytes: 1, text: 'false' }]);
const p = value('p', '*int', [{ bytes: 8, text: 'nil' }]);

export const traces = [
  trace('Two ways to declare', `var n int
s := "hi"
n = 5
fmt.Println(n, s)`, [
    step(1, { main: [n('0')] }, [], 'var makes a variable. You gave no value, so Go stores 0. Memory is never left as it was.'),
    step(2, { main: [n('0'), str('s', 2, 'A')] }, [hi], ':= makes a variable too, and finds the type from the value. A string is an address and a length.'),
    step(3, { main: [n('5'), str('s', 2, 'A')] }, [hi], 'A single = stores a new value in a variable that exists.'),
    step(4, { main: [n('5'), str('s', 2, 'A')] }, [hi], 'Both are used, so the program compiles.', '5 hi'),
  ], caveat),
  trace('Only zero values', `var ok bool
var name string
var p *int
fmt.Println(ok, name == "", p)`, [
    step(1, { main: [ok] }, [], 'The zero value of bool is false.'),
    step(2, { main: [ok, str('name', 0)] }, [], 'For a string it is the empty text: length 0.'),
    step(3, { main: [ok, str('name', 0), p] }, [], 'For a pointer it is nil: no address.'),
    step(4, { main: [ok, str('name', 0), p] }, [], 'All three can be read at once.', 'false true <nil>'),
  ], caveat),
];
