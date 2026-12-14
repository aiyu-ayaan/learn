import cover from '../../cover.ts';
import type { Allocation, Local, Step, Trace } from '../../../../../src/lib/trace.ts';

const a = cover.steps[0].frames[0].locals[0];
const b: Local = { id: 'b', name: 'b', type: 'vector&', state: 'live', fields: [{ name: 'ref', bytes: 8, to: { local: 'a' }, via: 'mut' }] };
const letters = (first: string): Allocation => ({ id: 'A', state: 'live', cells: [{ bytes: 1, text: first }, { bytes: 1, text: 'i' }] });
const step = (line: number, locals: Local[], first: string, note: string, output?: string): Step => ({
  line, frames: [{ name: 'main', locals }], heap: [letters(first)], note, output,
});

const reference: Trace = {
  version: 1, origin: 'authored', label: 'auto& b = a', caveat: cover.caveat,
  source: cover.source.replace('auto b', 'auto& b'),
  steps: [
    step(1, [a], 'h', cover.steps[0].note),
    step(2, [a, b], 'h', 'b is another name for a. No vector is made and no letter is copied.'),
    step(3, [a, b], 'H', 'The change goes through b to a, and lands in the letters that a owns.'),
    step(4, [a, b], 'H', 'Printing a shows the change that was made through b.', 'Hi'),
  ],
};

export const traces: Trace[] = [{ ...cover, label: 'auto b = a' }, reference];
