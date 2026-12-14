// Trace helpers for languages where a variable holds a reference: Python, JavaScript and Java.
import type { Allocation, Local } from '../../src/lib/trace.ts';

/** A variable that refers to an object on the heap. */
export const name = (name: string, alloc: string, extra: Partial<Local> = {}): Local => ({
  id: name, name, type: '', state: 'live', fields: [{ name: 'ref', bytes: 8, to: { alloc }, via: 'shared' }], ...extra,
});

/** An object with its parts. */
export const object = (id: string, parts: (string | number)[], bytes = 1, extra: Partial<Allocation> = {}): Allocation => ({
  id, state: 'live', cells: parts.map((text) => ({ bytes, text: String(text) })), ...extra,
});
