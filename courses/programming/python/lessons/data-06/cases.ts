import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: "Falsy values", code: "values = [0, 0.0, '', [], {}, None, False]\nprint([bool(v) for v in values])", result: "[False, False, False, False, False, False, False]", say: "These seven are false. Zero of any kind, anything empty, None and False." },
  { name: "Truthy values", code: "values = [1, -1, 'a', ' ', [0], 'False']\nprint([bool(v) for v in values])", result: "[True, True, True, True, True, True]", say: "Everything else is true. A list holding 0 is true, because it is not empty. The text 'False' is true too." },
  { name: "or", code: "print(0 or 5)\nprint('' or 'guest')\nprint('ada' or 'guest')", result: "5\nguest\nada", say: "or gives the first true operand, or the last one. It does not give True or False." },
  { name: "and", code: "print(3 and 4)\nprint(0 and 4)\nprint([] and 'x')", result: "4\n0\n[]", say: "and gives the first false operand, or the last one." },
  { name: "Short circuit", code: "def noisy(x):\n    print('checked', x)\n    return x\n\nprint(noisy(0) and noisy(1))\nprint(noisy(2) or noisy(3))", result: "checked 0\n0\nchecked 2\n2", say: "The right side runs only when the left side has not decided the answer." },
  { name: "Guard", code: "items = []\nprint(items and items[0])\nitems = ['a']\nprint(items and items[0])", result: "[]\na", say: "Short circuit protects the index. With an empty list, items[0] never runs." },
  { name: "Zero is a value", code: "count = 0\nprint(count or 10)\nprint(count if count is not None else 10)", result: "10\n0", say: "0 is a real answer, but or throws it away. Test for None when None is what you mean." },
  { name: "0 or 1/0", code: "print(0 or 1 / 0)", result: "ZeroDivisionError: division by zero", say: "The left side is false, so or must look at the right side, and that fails." },
];
