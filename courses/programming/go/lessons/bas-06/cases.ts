import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: 'With a value', code: 'switch day {\ncase "sat", "sun":\n\tfmt.Println("free")\ndefault:\n\tfmt.Println("work")\n}', mark: ['"sat", "sun"'], title: 'day is "sun"', result: 'free', say: 'One case may list several values. After it, the switch ends by itself.' },
  { name: 'Without a value', code: 'switch {\ncase t < 0:\n\tfmt.Println("ice")\ncase t < 20:\n\tfmt.Println("cool")\ndefault:\n\tfmt.Println("warm")\n}', mark: ['t < 0', 't < 20'], title: 't is 15', result: 'cool', say: 'Each case is a condition. The first true one runs. This is clearer than a long chain of else if.' },
  { name: 'With a first step', code: 'switch n := count(); {\ncase n > 3:\n\tfmt.Println("many")\ndefault:\n\tfmt.Println("few")\n}', mark: ['n := count();'], title: 'count() gives 5', result: 'many', say: 'n exists only inside the switch. The same form works with if.' },
  { name: 'fallthrough', code: 'switch n := 5; {\ncase n > 3:\n\tfmt.Println("many")\n\tfallthrough\ncase n > 100:\n\tfmt.Println("a lot")\n}', mark: ['fallthrough'], title: 'n is 5', result: 'many\na lot', say: 'fallthrough runs the next case without testing it. 5 is not above 100. You need this very rarely.' },
];
