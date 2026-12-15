// What a program's memory looks like after each step.
// Spike version of the format in development/docs/02-architecture.md.

/** `cell` is the cell of the allocation that a slice starts at. Without it, the arrow goes to the first one. */
export type Target = { local: string } | { alloc: string; cell?: number };

export interface Field {
  name?: string;
  bytes: number;
  text?: string;
  /** Set when this field is a pointer. */
  to?: Target;
  via?: 'owner' | 'shared' | 'mut';
}

export interface Local {
  /** Unique inside a trace, so the player can follow one variable. */
  id: string;
  name: string;
  type: string;
  state: 'live' | 'moved' | 'dropped';
  fields: Field[];
  /** The local whose bytes were copied to make this one. */
  copiedFrom?: string;
}

export interface Allocation {
  id: string;
  state: 'live' | 'freed';
  cells: Field[];
  copiedFrom?: string;
}

export interface Step {
  line: number;
  frames: { name: string; locals: Local[] }[];
  heap: Allocation[];
  output?: string;
  note: string;
}

export interface Trace {
  version: 1;
  label: string;
  source: string;
  origin: 'recorded' | 'authored';
  /** What the picture leaves out or draws differently. Shown under the player. */
  caveat: string;
  /** Colour of the memory surface. Without it, the player uses the colour of the course. */
  tint?: string;
  /** The program ends in a panic (exit code 101). The checker then compares only what it printed to stdout. */
  panics?: boolean;
  steps: Step[];
}

/** Plain-text form of one step, for the table and for screen readers. */
export function describe(step: Step): { stack: string; heap: string } {
  const target = (t: Target) => ('local' in t ? t.local : `heap ${t.alloc}${t.cell ? `, cell ${t.cell + 1}` : ''}`);
  const field = (f: Field) =>
    `${f.name ? `${f.name} ` : ''}${f.to ? `to ${target(f.to)}` : (f.text ?? 'unused')}`;
  const stack = step.frames.flatMap((f) =>
    f.locals.map((l) => `${l.name}: ${l.state === 'live' ? l.fields.map(field).join(', ') : l.state}`),
  );
  const heap = step.heap.map(
    (a) => `${a.id}: ${a.state === 'freed' ? 'freed' : a.cells.map((c) => c.text ?? '_').join(' ')}`,
  );
  return { stack: stack.join('; ') || 'empty', heap: heap.join('; ') || 'empty' };
}

/**
 * Trace for languages where `b = a` gives one value a second name.
 * The program has four lines: make a, assign b, change b, print a.
 */
export function aliased(o: {
  label?: string;
  /** Line 2 makes a separate copy instead. */
  copy?: boolean;
  source: string;
  output: string;
  caveat: string;
  /** Name of the part that points to the letters. */
  pointer: string;
  /** Bytes one letter takes. */
  letter: number;
  /** Parts stored next to the pointer, such as a length. */
  rest?: Field[];
  notes: [string, string, string, string];
}): Trace {
  const variable = (name: string, alloc: string): Local => ({
    id: name, name, type: '', state: 'live',
    fields: [{ name: o.pointer, bytes: 8, to: { alloc }, via: 'shared' }, ...(o.rest ?? [])],
  });
  const a = variable('a', 'A');
  const b = variable('b', o.copy ? 'B' : 'A');
  const letters = (id: string, first: string, copiedFrom?: string): Allocation => ({
    id, state: 'live', copiedFrom, cells: [first, 'i'].map((text) => ({ bytes: o.letter, text })),
  });
  const step = (line: number, locals: Local[], first: string, output?: string): Step => ({
    line, frames: [{ name: 'main', locals }], note: o.notes[line - 1], output,
    heap: !o.copy ? [letters('A', first)] : line === 1 ? [letters('A', 'h')] : [letters('A', 'h'), letters('B', first, line === 2 ? 'A' : undefined)],
  });
  return {
    version: 1, origin: 'authored', label: o.label ?? 'b = a', source: o.source, caveat: o.caveat,
    steps: [
      step(1, [a], 'h'),
      step(2, [a, o.copy ? b : { ...b, copiedFrom: 'a' }], 'h'),
      step(3, [a, b], 'H'),
      step(4, [a, b], 'H', o.output),
    ],
  };
}
