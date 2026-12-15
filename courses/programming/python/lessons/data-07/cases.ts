import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: "1 < 2 < 3", code: "print(1 < 2 < 3)\nprint(1 < 3 < 2)", result: "True\nFalse", say: "A chain means both comparisons joined by and." },
  { name: "Equal chain", code: "x = 5\nprint(0 <= x <= 10)\nprint(1 == 1.0 == True)", result: "True\nTrue", say: "The same chain works with == and with a mix of operators." },
  { name: "Odd chain", code: "print(3 > 2 < 5)\nprint(1 < 2 > 1)", result: "True\nTrue", say: "The ends are never compared with each other." },
  { name: "Once only", code: "def mid():\n    print('mid called')\n    return 5\n\nprint(0 < mid() < 10)\nprint(0 < mid() and mid() < 10)", result: "mid called\nTrue\nmid called\nmid called\nTrue", say: "In a chain the middle is worked out once. Written with and, it runs twice." },
  { name: "Texts", code: "print('apple' < 'banana')\nprint('Zebra' < 'apple')\nprint('10' < '9')", result: "True\nTrue\nTrue", say: "Texts are ordered by code point, one letter after the other. So Z comes before a, and '10' before '9'." },
  { name: "Lists and tuples", code: "print([1, 2] < [1, 3])\nprint((1, 'b') < (2, 'a'))\nprint([1, 2] < [1, 2, 0])", result: "True\nTrue\nTrue", say: "The first place that differs decides. A shorter list that matches so far is smaller." },
  { name: "Mixed numbers", code: "print(1 < 1.5)\nprint(True < 2)\nprint(1 == 1.0)", result: "True\nTrue\nTrue", say: "int, float and bool compare by value. bool is a kind of int." },
  { name: "None < 1", code: "print(None < 1)", result: "TypeError: '<' not supported between instances of 'NoneType' and 'int'", say: "None has no order against numbers either. Sorting a list that holds None fails for the same reason." },
];
