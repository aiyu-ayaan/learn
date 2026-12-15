import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: 'Insert', code: 'const n = 3;\nconsole.log(`${n} + ${n} = ${n + n}`);', mark: ['${n}', '${n + n}'], result: '3 + 3 = 6', say: 'Anything between ${ and } is an expression. Its value becomes text.' },
  { name: 'Lines', code: 'const poem = `line one\nline two`;\nconsole.log(poem);\nconsole.log(poem.length);', result: 'line one\nline two\n17', say: 'The line break in the file is part of the text. It counts as one character, so 8 + 1 + 8 = 17.' },
  { name: 'Objects', code: 'console.log(`${[1, 2, 3]} ${{}} ${null} ${undefined}`);', mark: ['${[1, 2, 3]}', '${{}}', '${null}', '${undefined}'], result: '1,2,3 [object Object] null undefined', say: 'Every value is turned into text. For an object, that is rarely what you want.' },
  { name: 'Escape', code: 'const price = 4.5;\nconsole.log(`\\${price} \\`quoted\\` ${price.toFixed(2)}`);', mark: ['\\${price}', '\\`quoted\\`'], result: '${price} `quoted` 4.50', say: 'A backslash switches off ${ and the backtick. Only these two need it.' },
  { name: 'Tag', code: 'function tag(strings, ...values) {\n  console.log(strings, values);\n}\ntag`a${1}b${2}c`;', mark: ['tag`'], result: "[ 'a', 'b', 'c' ] [ 1, 2 ]", say: 'A tag is a function. It gets the fixed pieces and the values apart, and decides what to do with them.' },
  { name: 'String.raw', code: 'const x = 1;\nconsole.log(String.raw`C:\\new\\table ${x}`);', mark: ['String.raw'], result: 'C:\\new\\table 1', say: 'String.raw is a ready-made tag. It keeps backslashes as they are, and still inserts values.' },
];
