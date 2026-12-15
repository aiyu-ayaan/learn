import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: "2 ** 100", code: "print(2 ** 100)\nprint(type(2 ** 100))", result: "1267650600228229401496703205376\n<class 'int'>", say: "The result has 31 digits and the type is still int. Python adds digits when the number needs them." },
  { name: "7 // 2 and 7 % 2", code: "print(7 // 2, 7 % 2)", result: "3 1", say: "// is the whole number of times 2 fits into 7. % is what is left." },
  { name: "-7 // 2", code: "print(-7 // 2)\nprint(-7 % 2)", result: "-4\n1", say: "// rounds down, toward minus infinity. So -3.5 becomes -4, and the rest is 1, never negative for a positive divisor." },
  { name: "7 // -2", code: "print(7 // -2)\nprint(7 % -2)", result: "-4\n-1", say: "The rest takes the sign of the divisor. The rule a == (a // b) * b + a % b always holds." },
  { name: "7 / 2", code: "print(7 / 2)\nprint(type(7 / 2))", result: "3.5\n<class 'float'>", say: "A single slash always gives a float, also when the division is exact." },
  { name: "Bases", code: "print(0b1010, 0o17, 0xFF)\nprint(bin(10), oct(15), hex(255))", result: "10 15 255\n0b1010 0o17 0xff", say: "The prefixes 0b, 0o and 0x write a number in base 2, 8 or 16. The number is the same int. Only the text differs." },
  { name: "int(text, base)", code: "print(int('ff', 16))\nprint(int('1010', 2))\nprint(int('12', 3))", result: "255\n10\n5", say: "int reads a text in the base you give. The default base is 10." },
];
