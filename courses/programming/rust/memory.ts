// Short ways to write the Rust values that many traces share.
import type { Allocation, Field, Local, Step, Trace } from '../../../src/lib/trace.ts';

export const CAVEAT = 'One square is one byte. This is an illustration: the compiler may store the three parts of a String in another order.';

/** A String or a Vec on the stack. */
export const string = (name: string, alloc: string, len: number, cap = len, extra: Partial<Local> = {}): Local => ({
  id: name, name, type: 'String', state: 'live',
  fields: [
    { name: 'ptr', bytes: 8, to: { alloc }, via: 'owner' },
    { name: 'len', bytes: 8, text: String(len) },
    { name: 'cap', bytes: 8, text: String(cap) },
  ],
  ...extra,
});

/** A reference to a local variable. */
export const ref = (name: string, type: string, local: string, via: 'shared' | 'mut' = 'shared'): Local => ({
  id: name, name, type, state: 'live', fields: [{ name: 'ptr', bytes: 8, to: { local }, via }],
});

/** A slice: a pointer into the heap, and a length. */
export const slice = (name: string, type: string, alloc: string, cell: number, len: number, via: 'shared' | 'mut' = 'shared'): Local => ({
  id: name, name, type, state: 'live',
  fields: [{ name: 'ptr', bytes: 8, to: { alloc, cell }, via }, { name: 'len', bytes: 8, text: String(len) }],
});

/** A variable whose value is stored directly on the stack. */
export const value = (name: string, type: string, fields: Field[], extra: Partial<Local> = {}): Local => ({
  id: name, name, type, state: 'live', fields, ...extra,
});

/** An i32 on the stack. Without text, the bytes are reserved and nothing is stored yet. */
export const int = (name: string, text?: string | number, extra: Partial<Local> = {}): Local =>
  value(name, 'i32', [{ bytes: 4, text: text?.toString() }], extra);

/** Letters on the heap, then the bytes that are reserved and not used. */
export const letters = (id: string, word: string, cap = word.length, extra: Partial<Allocation> = {}): Allocation => ({
  id, state: 'live', cells: Array.from({ length: cap }, (_, i) => ({ bytes: 1, text: word[i] })), ...extra,
});

export const numbers = (id: string, list: number[], cap = list.length, extra: Partial<Allocation> = {}): Allocation => ({
  id, state: 'live', cells: Array.from({ length: cap }, (_, i) => ({ bytes: 4, text: list[i]?.toString() })), ...extra,
});

export const gone = <T extends Local>(local: T, state: 'moved' | 'dropped' = 'dropped'): T => ({ ...local, state });
export const freed = (alloc: Allocation): Allocation => ({ ...alloc, state: 'freed' });

/** What most traces without heap memory leave out. */
export const SMALL = 'One square is one byte. This is an illustration: the compiler may keep small values in the processor instead of the stack.';

/** One step. `frames` goes from the first call to the newest. */
export const step = (line: number, frames: Record<string, Local[]>, heap: Allocation[], note: string, output?: string): Step => ({
  line, frames: Object.entries(frames).map(([name, locals]) => ({ name, locals })), heap, note, output,
});

export const trace = (label: string, source: string, steps: Step[], caveat = CAVEAT): Trace => ({
  version: 1, origin: 'authored', label, source, steps, caveat,
});
