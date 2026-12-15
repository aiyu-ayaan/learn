// Results printed by a real run with rustc 1.100.1.
import type { Case } from '../../../Cases.svelte';

const code = (text: string) => `let r: Result<i32, ParseIntError> = "${text}".parse();\nmatch r {\n    Ok(n) => println!("number {n}"),\n    Err(e) => println!("error: {e}"),\n}`;

export const cases: Case[] = [
  { name: '"42"', code: code('42'), mark: ['Ok(n)'], title: 'Ok(42)', result: 'number 42', say: 'Every character is a digit, so parse gives Ok with the number inside. The first arm runs, and n is 42.' },
  { name: '"4x"', code: code('4x'), mark: ['Err(e)'], title: 'Err(ParseIntError { kind: InvalidDigit })', result: 'error: invalid digit found in string', say: 'x is not a digit. parse gives Err with a ParseIntError inside, and the second arm runs.' },
  { name: '""', code: code(''), mark: ['Err(e)'], title: 'Err(ParseIntError { kind: Empty })', result: 'error: cannot parse integer from empty string', say: 'An empty text holds no number at all. The error says which problem it was.' },
  { name: '"99999999999"', code: code('99999999999'), mark: ['Err(e)'], title: 'Err(ParseIntError { kind: PosOverflow })', result: 'error: number too large to fit in target type', say: 'These are digits, but the number does not fit in an i32. That is an error too, not a wrong number.' },
  { name: '" 7"', code: code(' 7'), mark: ['Err(e)'], title: 'Err(ParseIntError { kind: InvalidDigit })', result: 'error: invalid digit found in string', say: 'A space is not a digit. Call trim first when the text comes from a person or a file.' },
];
