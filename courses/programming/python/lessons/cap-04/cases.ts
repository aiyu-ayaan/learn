// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: '2 + 3 * 4',
    code: 'expr = "2 + 3 * 4"\ntoks = tokenize(expr)\nast = Parser(toks).parse_expr()\nprint("tokens:", toks)\nprint("ast:", ast)\nprint("value:", eval_ast(ast))',
    result: `tokens: [('NUM', 2), ('+', '+'), ('NUM', 3), ('*', '*'), ('NUM', 4)]
ast: ('+', ('NUM', 2), ('*', ('NUM', 3), ('NUM', 4)))
value: 14`,
    say: 'parse_term binds * tighter than +, so 3 * 4 becomes the right child of +.',
  },
  {
    name: '(2 + 3) * 4',
    code: 'expr = "(2 + 3) * 4"\ntoks = tokenize(expr)\nast = Parser(toks).parse_expr()\nprint("tokens:", toks)\nprint("ast:", ast)\nprint("value:", eval_ast(ast))',
    result: `tokens: [('(', '('), ('NUM', 2), ('+', '+'), ('NUM', 3), (')', ')'), ('*', '*'), ('NUM', 4)]
ast: ('*', ('+', ('NUM', 2), ('NUM', 3)), ('NUM', 4))
value: 20`,
    say: 'Parentheses are handled in parse_factor, forcing 2 + 3 to group together inside *.',
  },
  {
    name: '10 - 6 / 2',
    code: 'expr = "10 - 6 / 2"\ntoks = tokenize(expr)\nast = Parser(toks).parse_expr()\nprint("ast:", ast)\nprint("value:", eval_ast(ast))',
    result: `ast: ('-', ('NUM', 10), ('/', ('NUM', 6), ('NUM', 2)))
value: 7.0`,
    say: 'Multi-digit numbers become one NUM token, and / returns a float just like Python.',
  },
  {
    name: 'Bad input',
    code: 'tokenize("2 + @")',
    result: `ValueError: Unexpected character: '@'`,
    say: 'The tokenizer rejects unknown characters immediately instead of letting invalid tokens reach the parser.',
  },
];
