// Places a whole course as one tree: sections on both sides of the middle, lessons outside them. Units are pixels.
export const ROW = 32;
const GAP = 30;

export interface Branch { side: 'left' | 'right'; y: number; rows: number[] }

/** Takes the number of lessons in each section. The first sections go on the right, as in the small maps. */
export function placeTree(counts: number[]): { height: number; branches: Branch[] } {
  const size = (n: number) => Math.max(n, 2) * ROW + GAP;
  const sum = (list: number[]) => list.reduce((total, n) => total + size(n), 0);
  // The split that makes the two sides most equal in height.
  let split = counts.length;
  for (let i = 1; i < counts.length; i++) {
    const uneven = (at: number) => Math.abs(sum(counts.slice(0, at)) - sum(counts.slice(at)));
    if (uneven(i) < uneven(split)) split = i;
  }
  const height = Math.max(sum(counts.slice(0, split)), sum(counts.slice(split)));
  const place = (list: number[], side: Branch['side']): Branch[] => {
    let top = (height - sum(list)) / 2;
    return list.map((n) => {
      const y = top + size(n) / 2;
      top += size(n);
      return { side, y, rows: Array.from({ length: n }, (_, i) => y + (i - (n - 1) / 2) * ROW) };
    });
  };
  return { height, branches: [...place(counts.slice(0, split), 'right'), ...place(counts.slice(split), 'left')] };
}
