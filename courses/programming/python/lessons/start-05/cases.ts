// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'sep and end',
    code: 'print("a", "b", "c", sep="-")\nprint("hi", end=" ")\nprint("there")',
    result: 'a-b-c\nhi there',
    say: 'sep sets what goes between arguments (default is a space). end sets what goes at the end (default is a newline).',
  },
  {
    name: 'f-string expression',
    code: 'qty = 3\nprice = 2.5\nprint(f"{qty} x {price} = {qty * price}")',
    result: '3 x 2.5 = 7.5',
    say: 'Any expression inside { } is evaluated and converted to text.',
  },
  {
    name: 'Width and alignment',
    code: 'for item, cost in [("tea", 1.8), ("coffee", 3.5)]:\n    print(f"{item:<8}{cost:>6.2f}")',
    result: 'tea       1.80\ncoffee    3.50',
    say: '<8 pads on the right to 8 characters. >6.2f pads on the left to 6 characters with 2 decimal places.',
  },
  {
    name: 'Thousands and sign',
    code: 'n = 1250000\nprint(f"{n:,}")\nprint(f"{42:+d} {-42:+d}")',
    result: '1,250,000\n+42 -42',
    say: ', inserts thousands separators, and + forces a sign on positive numbers too.',
  },
  {
    name: 'str vs repr (!r)',
    code: 's = "42"\nn = 42\nprint(s, n)\nprint(f"{s!r} {n!r}")',
    result: "42 42\n'42' 42",
    say: 'By default print uses str(), so "42" and 42 look the same. !r calls repr(), keeping quotes on strings.',
  },
  {
    name: 'Debug with =',
    code: 'x = 7\ny = 3\nprint(f"{x=} {x + y=}")',
    result: 'x=7 x + y=10',
    say: 'A trailing = prints both the expression text and its repr value.',
  },
];
