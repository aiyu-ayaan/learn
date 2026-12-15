// Written by hand. Both programs were run with rustc 1.100.1, which also gave the size of the Result: 8 bytes.
import { step, trace, value } from '../../memory.ts';
import type { Local } from '../../../../../src/lib/trace.ts';

const program = (b: string) => `use std::num::ParseIntError;

fn total(a: &str, b: &str) -> Result<i32, ParseIntError> {
    let x: i32 = a.parse()?;
    let y: i32 = b.parse()?;
    Ok(x + y)
}

fn main() {
    let r = total("2", "${b}");
    println!("{r:?}");
}`;

const caveat = 'One square is one byte. This is an illustration: the texts "2" and "3" are stored in the program itself, so their address is shown as the text. The compiler chooses how a Result is laid out; here it takes 8 bytes.';
const text = (name: string, t: string): Local => value(name, '&str', [{ name: 'ptr', bytes: 8, text: `"${t}"` }, { name: 'len', bytes: 8, text: '1' }]);
const int = (name: string, n?: number) => value(name, 'i32', [{ bytes: 4, text: n?.toString() }]);
const result = (tag?: 'Ok' | 'Err', inside?: string) =>
  value('r', 'Result<i32, ParseIntError>', [{ name: 'tag', bytes: 4, text: tag }, { name: tag === 'Err' ? 'error' : 'value', bytes: 4, text: inside }]);

const begin = (b: string) => [
  step(10, { main: [result()] }, [], 'main reserves room for r and calls total.'),
  step(3, { main: [result()], total: [text('a', '2'), text('b', b)] }, [], 'total starts with two texts. Each one is an address and a length.'),
  step(4, { main: [result()], total: [text('a', '2'), text('b', b), int('x', 2)] }, [],
    'a.parse() gives Ok(2). The ? takes the 2 out of the Ok, and x gets it.'),
];

const works = trace('total("2", "3")', program('3'), [
  ...begin('3'),
  step(5, { main: [result()], total: [text('a', '2'), text('b', '3'), int('x', 2), int('y', 3)] }, [],
    'b.parse() gives Ok(3). The ? takes the 3 out, and y gets it.'),
  step(6, { main: [result('Ok', '5')] }, [], 'total returns Ok(5) into r, and its frame is gone.'),
  step(11, { main: [result('Ok', '5')] }, [], 'println! prints the Result.', 'Ok(5)'),
], caveat);

const fails = trace('total("2", "x")', program('x'), [
  ...begin('x'),
  step(5, { main: [result('Err', 'InvalidDigit')] }, [],
    'b.parse() gives an Err. The ? returns that Err from total at once. y never gets a value, and line 6 never runs.'),
  step(11, { main: [result('Err', 'InvalidDigit')] }, [], 'println! prints the error that came back.', 'Err(ParseIntError { kind: InvalidDigit })'),
], caveat);

export const traces = [works, fails];
