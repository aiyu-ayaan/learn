// What a program's memory looks like after each step.
// Spike version of the format in development/docs/02-architecture.md.

export type Target = { local: string } | { alloc: string };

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
  steps: Step[];
}

/** Plain-text form of one step, for the table and for screen readers. */
export function describe(step: Step): { stack: string; heap: string } {
  const target = (t: Target) => ('local' in t ? t.local : `heap ${t.alloc}`);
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
