// What `as` does between number types.

export const targets = ['u8', 'i8', 'u32', 'i64'] as const;
export type Target = (typeof targets)[number];
export type Source = { type: 'u8' | 'i32'; value: bigint } | { type: 'f64'; value: number };

const size = { u8: 1, i8: 1, i32: 4, u32: 4, i64: 8 };
const signed = (type: string) => type.startsWith('i');
const fit = (n: bigint, type: Target) => (signed(type) ? BigInt.asIntN : BigInt.asUintN)(size[type] * 8, n);

export function cast(from: Source, to: Target): bigint {
  if (from.type !== 'f64') return fit(from.value, to);
  if (Number.isNaN(from.value)) return 0n;
  const top = 2n ** BigInt(size[to] * 8 - (signed(to) ? 1 : 0)) - 1n;
  const bottom = signed(to) ? -top - 1n : 0n;
  if (from.value >= Number(top)) return top;
  if (from.value <= Number(bottom)) return bottom;
  return BigInt(Math.trunc(from.value));
}

/** Bytes in memory, lowest first, in hexadecimal. */
export const bytes = (n: bigint, type: keyof typeof size) =>
  Array.from({ length: size[type] }, (_, i) => ((n >> BigInt(8 * i)) & 0xffn).toString(16).toUpperCase().padStart(2, '0'));

/** What happened, in one sentence. */
export function explain(from: Source, to: Target): string {
  const result = cast(from, to);
  if (from.type === 'f64') {
    if (Number.isNaN(from.value)) return 'NaN is not a number, so the result is 0.';
    if (result !== BigInt(Math.trunc(from.value))) return `The value is outside the range of ${to}. The result is the nearest end of that range.`;
    return 'The digits after the point are cut off. The number is not rounded.';
  }
  const [a, b] = [size[from.type], size[to]];
  if (b < a) return result === from.value ? `Only the lowest ${b === 1 ? 'byte is' : `${b} bytes are`} kept. The others held nothing that matters, so the value is the same.` : `Only the lowest ${b === 1 ? 'byte is' : `${b} bytes are`} kept. The rest of the number is lost.`;
  if (b === a) return result === from.value ? 'The bytes stay the same, and so does the value.' : `The bytes stay the same. ${to} reads them in another way.`;
  return from.value < 0n ? (result === from.value ? 'The new bytes are filled with FF, so the number stays negative.' : `The new bytes are filled with FF, and ${to} has no negative numbers.`) : 'The new bytes are filled with 00. The value is the same.';
}
