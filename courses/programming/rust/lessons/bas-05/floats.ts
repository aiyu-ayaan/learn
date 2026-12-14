// The value a float really holds, and how Rust prints it.

export type Float = 'f32' | 'f64';

/** The nearest value that the type can hold. */
export const store = (n: number, type: Float) => (type === 'f32' ? Math.fround(n) : n);

/** Adding in the precision of the type. Both numbers must be stored first. */
export const add = (a: number, b: number, type: Float) => store(a + b, type);

/** Every digit of the stored value. It has an end, because a float is a sum of powers of two. */
export const exact = (n: number) => n.toFixed(100).replace(/\.?0+$/, '');

/** The shortest text that leads back to the same value, as {} does. For numbers of everyday size. */
export function print(n: number, type: Float): string {
  if (type === 'f64') return String(n);
  for (let digits = 1; ; digits++) {
    const text = n.toPrecision(digits);
    if (Math.fround(+text) === n) return String(+text);
  }
}
