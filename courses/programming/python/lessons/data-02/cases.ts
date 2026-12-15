import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: "isclose", code: "import math\nprint(math.isclose(0.1 + 0.2, 0.3))\nprint(math.isclose(1e-10, 2e-10))\nprint(math.isclose(1e-10, 2e-10, abs_tol=1e-9))", result: "True\nFalse\nTrue", say: "isclose compares with a relative tolerance of 1e-09. Near zero, add abs_tol." },
  { name: "Decimal", code: "from decimal import Decimal\nprint(Decimal('0.1') + Decimal('0.2'))\nprint(Decimal('0.1') + Decimal('0.2') == Decimal('0.3'))", result: "0.3\nTrue", say: "Decimal stores the digits you wrote, in base 10. Build it from a text, not from a float." },
  { name: "round", code: "print(round(2.675, 2))\nprint(round(0.5), round(1.5), round(2.5))", result: "2.67\n0 2 2", say: "2.675 is stored a little below 2.675, so it rounds down. Exact halves go to the even neighbour." },
  { name: "Big floats", code: "print(2.0 ** 53 + 1)\nprint(2 ** 53 + 1)", result: "9007199254740992.0\n9007199254740993", say: "Above 2 ** 53 a float cannot hold every whole number. An int can." },
];
