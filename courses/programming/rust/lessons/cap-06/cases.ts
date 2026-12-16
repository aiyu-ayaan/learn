// Results from real runs of the interpreter below with rustc 1.100.1 (edition 2024).
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: "1 + 2 * 3",
    code: "> 1 + 2 * 3",
    result: "tokens: [Num(1.0), Op('+'), Num(2.0), Op('*'), Num(3.0)]\ntree:   (1 + (2 * 3))\nvalue:  7",
    say: "* has power 2, + has power 1, so 2 * 3 is built first and becomes the right side of +.",
  },
  {
    name: "(1 + 2) * 3",
    code: "> (1 + 2) * 3",
    result: "tokens: [Op('('), Num(1.0), Op('+'), Num(2.0), Op(')'), Op('*'), Num(3.0)]\ntree:   ((1 + 2) * 3)\nvalue:  9",
    say: "atom sees ( and parses a whole expression inside, so the brackets win over power.",
  },
  {
    name: "10 - 4 - 3",
    code: "> 10 - 4 - 3",
    result: "tokens: [Num(10.0), Op('-'), Num(4.0), Op('-'), Num(3.0)]\ntree:   ((10 - 4) - 3)\nvalue:  3",
    say: "The second - has the same power as the first, so the inner call stops and the loop adds it on the left.",
  },
  {
    name: "let r = 2",
    code: "> let r = 2",
    result: "tokens: [Let, Name(\"r\"), Op('='), Num(2.0)]\ntree:   2\nvalue:  r = 2",
    say: "statement sees Let, reads a name and =, then parses the expression. run stores the value.",
  },
  {
    name: "3.14 * r * r",
    code: "> 3.14 * r * r",
    result: "tokens: [Num(3.14), Op('*'), Name(\"r\"), Op('*'), Name(\"r\")]\ntree:   ((3.14 * r) * r)\nvalue:  12.56",
    say: "Run after let r = 2. eval looks up r in the HashMap of variables.",
  },
  {
    name: "8 / (r - 2)",
    code: "> 8 / (r - 2)",
    result: "tokens: [Num(8.0), Op('/'), Op('('), Name(\"r\"), Op('-'), Num(2.0), Op(')')]\ntree:   (8 / (r - 2))\nvalue:  error: division by zero",
    say: "The tree is fine. Only eval can know that r - 2 is 0, and it returns an Err instead of inf.",
  },
  {
    name: "2 +",
    code: "> 2 +",
    result: "tokens: [Num(2.0), Op('+')]\ntree:   error: unexpected end of input\nvalue:  error: unexpected end of input",
    say: "The lexer is happy. The parser needs an atom after + and finds no token.",
  },
  {
    name: "2 $ 3",
    code: "> 2 $ 3",
    result: "tokens: error: unexpected character '$'\nvalue:  error: unexpected character '$'",
    say: "The lexer stops at the first character it does not know. Nothing after it runs.",
  },
];
