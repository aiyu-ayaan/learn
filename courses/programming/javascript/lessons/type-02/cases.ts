import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: '2 ** 64', code: 'console.log(2 ** 64);\nconsole.log(2n ** 64n);', mark: ['2n ** 64n'], result: '18446744073709552000\n18446744073709551616n', say: 'The number is rounded to about 16 digits, and the rest is zeros. The BigInt has every digit.' },
  { name: '2 ** 53 + 1', code: 'console.log(2 ** 53 + 1);\nconsole.log(2n ** 53n + 1n);', mark: ['1n'], result: '9007199254740992\n9007199254740993n', say: 'A number cannot tell 2 ** 53 from 2 ** 53 + 1. A BigInt can.' },
  { name: '7n / 2n', code: 'console.log(7n / 2n, -7n / 2n, 7n % 2n);', mark: ['7n / 2n'], result: '3n -3n 1n', say: 'Division of BigInts gives a whole number. The fraction is cut off towards zero.' },
  { name: '1n + 1', code: 'console.log(1n + 1);', mark: ['1n + 1'], result: 'TypeError: Cannot mix BigInt and other types, use explicit conversions', say: 'JavaScript refuses to guess. Convert one side yourself: BigInt(1) or Number(1n).' },
  { name: '10n == 10', code: 'console.log(10n === 10, 10n == 10, 1n < 2);', mark: ['10n === 10', '10n == 10', '1n < 2'], result: 'false true true', say: 'The types differ, so === says false. == and < compare the values.' },
  { name: 'Number(big)', code: 'console.log(Number(2n ** 64n), Number(2n ** 53n + 1n));', mark: ['Number('], result: '18446744073709552000 9007199254740992', say: 'Going back to a number rounds again. The last digits are lost.' },
];
