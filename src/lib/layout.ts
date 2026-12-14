// Places one step on the mat. Every unit is one grid square, and one square is one byte.
// A row is 8 bytes wide: one machine word.
import type { Allocation, Local, Step } from './trace.ts';

export const WORD = 8;
const STACK_X = 1;
const HEAP_X = 12;
const TOP = 2; // first row is the "Stack" and "Heap" headings

export interface Box { id: string; x: number; y: number; w: number; h: number }
export interface Cell { x: number; y: number; w: number; name?: string; text?: string; pointer: boolean }
export interface Card extends Box { cells: Cell[]; from?: { dx: number; dy: number } }
export interface LocalCard extends Card { local: Local }
export interface HeapCard extends Card { alloc: Allocation }
export interface Arrow { id: string; path: string; via: 'owner' | 'shared' | 'mut' }
export interface Cover extends Box { via: 'shared' | 'mut'; by: string }

export interface Layout {
  frames: (Box & { name: string })[];
  locals: LocalCard[];
  heap: HeapCard[];
  arrows: Arrow[];
  tabs: { id: string; x: number; y: number }[];
  covers: Cover[];
  rows: number;
}

/** Puts fields in byte order, starting a new row when a field does not fit in the current word. */
function pack(fields: Local['fields']): { cells: Cell[]; rows: number } {
  let x = 0;
  let y = 0;
  const cells = fields.map((f) => {
    if (x + f.bytes > WORD) { x = 0; y += 1; }
    const cell = { x, y, w: f.bytes, name: f.name, text: f.text, pointer: !!f.to };
    x += f.bytes;
    return cell;
  });
  return { cells, rows: y + 1 };
}

const width = (cells: Cell[]) => Math.max(...cells.map((c) => c.x + c.w));

export function layout(step: Step): Layout {
  const out: Layout = { frames: [], locals: [], heap: [], arrows: [], tabs: [], covers: [], rows: 0 };
  let y = TOP;

  for (const frame of step.frames) {
    const top = y;
    y += 1;
    for (const local of frame.locals) {
      const { cells, rows } = pack(local.fields);
      out.locals.push({ id: local.id, local, cells, x: STACK_X, y: y + 1, w: width(cells), h: rows });
      y += rows + 1;
    }
    y += 0.5;
    out.frames.push({ id: `${frame.name}-${out.frames.length}`, name: frame.name, x: STACK_X - 0.5, y: top, w: WORD + 0.5, h: y - top });
    y += 0.5;
  }

  let heapY = TOP + 2;
  for (const alloc of step.heap) {
    const { cells, rows } = pack(alloc.cells);
    out.heap.push({ id: alloc.id, alloc, cells, x: HEAP_X, y: heapY, w: width(cells), h: rows });
    heapY += rows + 3;
  }

  const offset = (cards: Card[], card: Card, from?: string) => {
    const source = cards.find((c) => c.id === from);
    return source && { dx: source.x - card.x, dy: source.y - card.y };
  };
  for (const c of out.locals) c.from = offset(out.locals, c, c.local.copiedFrom);
  for (const c of out.heap) c.from = offset(out.heap, c, c.alloc.copiedFrom);

  for (const card of out.locals) {
    if (card.local.state !== 'live') continue;
    card.local.fields.forEach((field, i) => {
      if (!field.to) return;
      const via = field.via ?? 'owner';
      const start = { x: card.x + card.w, y: card.y + card.cells[i].y + 0.5 };
      const id = `${card.id}-${i}`;
      if ('alloc' in field.to) {
        const target = out.heap.find((h) => h.id === (field.to as { alloc: string }).alloc);
        if (!target) throw new Error(`${card.id} points to a missing allocation`);
        const cell = target.cells[field.to.cell ?? 0];
        const row = target.y + cell.y;
        // A cell inside a row is reached from above or below, so the arrow does not cross the cells before it.
        const side = start.y > row + 1 ? { edge: row + 1.1, bend: row + 2.5 } : { edge: row - 0.1, bend: row - 1.5 };
        const middle = target.x + cell.x + cell.w / 2;
        const path = cell.x ? `${middle} ${start.y} ${middle} ${side.bend} ${middle} ${side.edge}`
          : `${start.x + 1.5} ${start.y} ${target.x - 1.8} ${row + 0.5} ${target.x - 0.15} ${row + 0.5}`;
        out.arrows.push({ id, via, path: `M${start.x} ${start.y}C${path}` });
        if (via === 'owner') out.tabs.push({ id: target.id, x: card.x + WORD - 3, y: card.y - 1 });
      } else {
        const target = out.locals.find((l) => l.id === (field.to as { local: string }).local);
        if (!target) throw new Error(`${card.id} points to a missing local`);
        const end = { x: target.x + target.w, y: target.y + target.h - 0.5 };
        out.arrows.push({ id, via, path: `M${start.x} ${start.y}C${start.x + 2} ${start.y} ${end.x + 2} ${end.y} ${end.x + 0.15} ${end.y}` });
        if (via === 'owner') return;
        // Readers share one label. Of several writers, only the newest may be used.
        const same = out.covers.find((c) => c.x === target.x && c.y === target.y);
        if (same) same.by = via === 'mut' ? card.local.name : `${same.by}, ${card.local.name}`;
        else out.covers.push({ id: `${id}-cover`, via, by: card.local.name, x: target.x, y: target.y, w: target.w, h: target.h });
      }
    });
  }

  out.rows = Math.max(y, heapY - 1);
  return out;
}
