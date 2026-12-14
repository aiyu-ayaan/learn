import type { Allocation, Local, Step, Trace } from '../../../../../src/lib/trace.ts';

const small: Local = { id: 'small', name: 'small', type: 'i32', state: 'live', fields: [{ bytes: 4, text: '7' }] };
const boxed: Local = { id: 'boxed', name: 'boxed', type: 'Box<i32>', state: 'live', fields: [{ name: 'ptr', bytes: 8, to: { alloc: 'A' }, via: 'owner' }] };
const seven: Allocation = { id: 'A', state: 'live', cells: [{ bytes: 4, text: '7' }] };
const step = (line: number, locals: Local[], heap: Allocation[], note: string, output?: string): Step => ({
  line, frames: [{ name: 'main', locals }], heap, note, output,
});

export const traces: Trace[] = [{
  version: 1, origin: 'authored', label: 'Box::new(7)',
  caveat: 'One square is one byte. This is an illustration: an allocator also keeps notes about each piece of memory, which are not drawn.',
  source: `fn main() {
    let small = 7;
    let boxed = Box::new(7);
    println!("{}", small + *boxed);
}`,
  steps: [
    step(1, [], [], 'main starts with an empty frame.'),
    step(2, [small], [], 'small is in the frame itself. 4 bytes on the stack.'),
    step(3, [small, boxed], [seven], 'Box::new asks for 4 bytes on the heap and puts 7 there. boxed holds only the address: 8 bytes on the stack.'),
    step(4, [small, boxed], [seven], '*boxed means: follow the address and read the value. 7 + 7 is 14.', '14'),
    step(5, [{ ...small, state: 'dropped' }, { ...boxed, state: 'dropped' }], [{ ...seven, state: 'freed' }],
      'main ends. boxed owned the heap value, so Rust gives that memory back.', '14'),
  ],
}];
