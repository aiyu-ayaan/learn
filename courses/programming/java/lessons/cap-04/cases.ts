// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'let & multiply',
    title: 'Bind a variable, then use it',
    code: 'int a = run("let x = 2 + 3; x * 4");\nSystem.out.println("let x = 2 + 3; x * 4 => " + a);',
    mark: ['let x = 2 + 3; x * 4'],
    result: 'let x = 2 + 3; x * 4 => 20',
    say: 'LetStmt evaluates 2 + 3, stores x = 5 in env, and ExprStmt evaluates x * 4 to 20.',
  },
  {
    name: 'precedence',
    title: 'Multiplication binds tighter than addition',
    code: 'int b = run("1 + 2 * 3");\nSystem.out.println("1 + 2 * 3 => " + b);',
    mark: ['2 * 3'],
    result: '1 + 2 * 3 => 7',
    say: 'parseExpr calls parseTerm for operands, so 2 * 3 becomes the right child of +.',
  },
  {
    name: 'undefined variable',
    title: 'Unknown names fail with a clear error',
    code: 'run("x + 1");',
    mark: ['x'],
    result: 'error: undefined variable: x',
    say: 'evalExpr looks up "x" in env and throws IllegalStateException when it is missing.',
  },
];
