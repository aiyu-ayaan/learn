/** The part of Rust's format rules that the simulator shows. `precision` applies to text and to numbers with a point. */
export type Align = '' | '<' | '^' | '>';
export interface Spec { align: Align; zero: boolean; width: number; precision?: number }

export const spec = (o: Spec) =>
  `${o.align}${o.zero ? '0' : ''}${o.width || ''}${o.precision === undefined ? '' : `.${o.precision}`}`;

export function format(value: string | number, o: Spec): string {
  const number = typeof value === 'number';
  let text = String(value);
  if (o.precision !== undefined) {
    if (!number) text = text.slice(0, o.precision);
    else if (!Number.isInteger(value)) text = value.toFixed(o.precision);
  }
  const room = Math.max(0, o.width - text.length);
  // For numbers, 0 wins over the side.
  if (o.zero && number) return '0'.repeat(room) + text;
  const align = o.align || (number ? '>' : '<');
  const left = align === '<' ? 0 : align === '>' ? room : Math.floor(room / 2);
  return ' '.repeat(left) + text + ' '.repeat(room - left);
}
