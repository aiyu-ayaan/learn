// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: '(2 + 3) * 4',
    code: `Expr e = new Mul(new Add(new Num(2), new Num(3)), new Num(4));
System.out.println(format(e) + " = " + eval(e));`,
    mark: ['new Mul(new Add(new Num(2), new Num(3)), new Num(4))'],
    title: 'Nested tree evaluates inside out',
    result: '((2 + 3) * 4) = 20',
    say: 'eval(Add(2, 3)) returns 5 first, then Mul multiplies 5 * 4.',
  },
  {
    name: '9 / 2',
    code: `Expr e = new Div(new Num(9), new Num(2));
System.out.println(format(e) + " = " + eval(e));`,
    mark: ['new Div(new Num(9), new Num(2))'],
    title: 'Integer division truncates',
    result: '(9 / 2) = 4',
    say: 'Because eval returns int, 9 / 2 produces 4.',
  },
  {
    name: '1 / 0',
    code: `Expr e = new Div(new Num(1), new Num(0));
System.out.println(eval(e));`,
    mark: ['new Num(0)'],
    title: 'Zero divisor is caught explicitly',
    result: 'caught: divide by zero',
    say: 'The Div branch checks rv == 0 before dividing and throws ArithmeticException("divide by zero").',
  },
];
