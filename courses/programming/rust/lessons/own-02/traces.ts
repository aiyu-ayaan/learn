import type { Allocation, Local, Step, Trace } from '../../../../../src/lib/trace.ts';

const text = (name: string, alloc: string, state: Local['state'] = 'live'): Local => ({
  id: name, name, type: 'String', state,
  fields: [
    { name: 'ptr', bytes: 8, to: { alloc }, via: 'owner' },
    { name: 'len', bytes: 8, text: '5' },
    { name: 'cap', bytes: 8, text: '5' },
  ],
});
const letters = (id: string, word: string, state: Allocation['state'] = 'live'): Allocation => ({
  id, state, cells: [...word].map((c) => ({ bytes: 1, text: c })),
});
const step = (line: number, locals: Local[], heap: Allocation[], note: string, output?: string): Step => ({
  line, frames: [{ name: 'main', locals }], heap, note, output,
});
const outer = text('outer', 'A');
const a = letters('A', 'outer');

export const traces: Trace[] = [{
  version: 1, origin: 'authored', label: 'scope',
  caveat: 'One square is one byte. This is an illustration: the compiler may store the three parts of a String in another order.',
  source: `fn main() {
    let outer = String::from("outer");
    {
        let inner = String::from("inner");
        println!("{inner}");
    }
    println!("{outer}");
}`,
  steps: [
    step(2, [outer], [a], 'outer owns its letters.'),
    step(3, [outer], [a], 'An opening brace starts a new scope.'),
    step(4, [outer, text('inner', 'B')], [a, letters('B', 'inner')], 'inner owns a second piece of the heap.'),
    step(5, [outer, text('inner', 'B')], [a, letters('B', 'inner')], 'Both variables can be used here.', 'inner'),
    step(6, [outer, text('inner', 'B', 'dropped')], [a, letters('B', 'inner', 'freed')], 'The scope of inner ends at this brace. Rust frees its letters right here, not later.', 'inner'),
    step(7, [outer], [a], 'outer is still in its scope, so it still works.', 'inner\nouter'),
    step(8, [text('outer', 'A', 'dropped')], [letters('A', 'outer', 'freed')], 'The scope of outer ends, and its letters are freed.', 'inner\nouter'),
  ],
}];
