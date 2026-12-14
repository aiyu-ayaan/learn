// What Rust does when the result of a calculation does not fit its type.

export const types = ['u8', 'i8', 'u16', 'i16', 'i32', 'u64', 'i128'] as const;
export type Int = (typeof types)[number];
export type Op = 'add' | 'sub' | 'mul';

export const bits = (type: Int) => Number(type.slice(1));
const signed = (type: Int) => type.startsWith('i');
export const min = (type: Int) => (signed(type) ? -(2n ** BigInt(bits(type) - 1)) : 0n);
export const max = (type: Int) => 2n ** BigInt(bits(type) - (signed(type) ? 1 : 0)) - 1n;

export function calculate(type: Int, a: bigint, op: Op, b: bigint) {
  const exact = op === 'add' ? a + b : op === 'sub' ? a - b : a * b;
  const fits = exact >= min(type) && exact <= max(type);
  return {
    exact,
    fits,
    wrapped: signed(type) ? BigInt.asIntN(bits(type), exact) : BigInt.asUintN(bits(type), exact),
    saturated: exact < min(type) ? min(type) : exact > max(type) ? max(type) : exact,
  };
}
