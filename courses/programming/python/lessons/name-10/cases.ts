import type { Case } from '../../../Cases.svelte';

const program = (n: string) => `a = ${n}\nb = int('${n}')\nprint(a == b, a is b)`;

export const cases: Case[] = [
  { name: '-6', code: program('-6'), result: 'True False', say: 'Just below the range. The second line makes a new object.' },
  { name: '-5', code: program('-5'), result: 'True True', say: 'The smallest number that is kept ready.' },
  { name: '256', code: program('256'), result: 'True True', say: 'The largest number that is kept ready. int gives you the same object again.' },
  { name: '257', code: program('257'), result: 'True False', say: 'One more, and there are two objects. They are still equal.' },
  { name: 'Text', code: "a = 'hi'\nb = ''.join(['h', 'i'])\nprint(a == b, a is b)", result: 'True False', say: 'A text in your code and a text made while the program runs are two objects, even with the same letters.' },
];
