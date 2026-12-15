import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: "'5' + 3", code: "console.log('5' + 3);", mark: ["'5' + 3"], result: '53', say: 'If one side of + is a text, the other side becomes a text, and the two are joined.' },
  { name: "'5' - 3", code: "console.log('5' - 3, '5' * '2');", mark: ["'5' - 3", "'5' * '2'"], result: '2 10', say: 'Minus and times have no meaning for texts. Both sides become numbers.' },
  { name: 'true + 1', code: 'console.log(true + 1, null + 1, undefined + 1);', mark: ['true + 1', 'null + 1', 'undefined + 1'], result: '2 1 NaN', say: 'true becomes 1 and null becomes 0. undefined becomes NaN, because it has no number.' },
  { name: '[] + {}', code: 'console.log([1, 2] + "", [] + [], [] + {});', mark: ['[1, 2] + ""', '[] + []', '[] + {}'], result: '1,2  [object Object]', say: 'Objects become texts first. An array joins its items with commas, an empty array gives an empty text, and a plain object gives [object Object].' },
  { name: '1 + 2 + "3"', code: "console.log(1 + 2 + '3', '1' + 2 + 3);", mark: ["1 + 2 + '3'", "'1' + 2 + 3"], result: '33 123', say: 'The line is read from left to right. 1 + 2 is 3, and then the text starts. In the second one the text starts at once.' },
  { name: "'10' < '9'", code: "console.log('10' < '9', 10 < '9', '10' < 9);", mark: ["'10' < '9'", "10 < '9'", "'10' < 9"], result: 'true false false', say: 'Two texts are compared letter by letter, and "1" comes before "9". If one side is a number, the other becomes a number too.' },
  { name: 'valueOf', code: 'const price = {\n  cents: 450,\n  valueOf() { return this.cents; },\n  toString() { return `${this.cents / 100} euro`; },\n};\nconsole.log(price + 1, `${price}`, price * 2);', mark: ['valueOf', 'toString'], result: '451 4.5 euro 900', say: 'Text places call toString. Number places and + call valueOf. You decide what your object turns into.' },
];
