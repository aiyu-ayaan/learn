import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: 'Falsy', code: "console.log(...[false, 0, -0, 0n, '', null, undefined, NaN].map(Boolean));", mark: ['false, 0, -0, 0n, \'\', null, undefined, NaN'], result: 'false false false false false false false false', say: 'These eight values are falsy. Nearly everything else is truthy.' },
  { name: 'Truthy', code: "console.log(...['0', 'false', ' ', [], {}].map(Boolean));", mark: ["'0', 'false', ' ', [], {}"], result: 'true true true true true', say: 'A text with something in it is truthy, whatever it says. An empty array and an empty object are truthy too.' },
  { name: '||', code: 'const count = 0;\nconsole.log(count || 10);', mark: ['||'], result: '10', say: '|| replaces every falsy value. A real 0 is thrown away.' },
  { name: '??', code: 'const count = 0;\nconsole.log(count ?? 10);', mark: ['??'], result: '0', say: '?? replaces only null and undefined. The 0 stays.' },
  { name: '&&', code: "console.log('a' && 'b' && 'c', 0 && 2);", mark: ['&&'], result: 'c 0', say: '&& stops at the first falsy value and gives it back. If there is none, you get the last value.' },
  { name: '?.', code: 'const user = { address: { city: "Rome" } };\nconsole.log(user.phone?.number);', mark: ['?.'], result: 'undefined', say: 'user.phone is undefined, so ?. stops there and gives undefined. Without it, you get an error.' },
];
