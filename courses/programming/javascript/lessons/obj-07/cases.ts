// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Private field',
    code: "class Account {\n  #balance = 0;\n  constructor(start) { this.#balance = start; }\n  deposit(amount) { if (amount > 0) this.#balance += amount; }\n  get balance() { return this.#balance; }\n}\nconst a = new Account(10);\na.deposit(5);\nconsole.log(a.balance, Object.keys(a), '#balance' in a);",
    mark: ['#balance'],
    result: '15 [] false',
    say: '#balance is truly private to the Account class body. Object.keys and "in" do not see it.',
  },
  {
    name: 'Static members',
    code: "class Money {\n  static currency = 'EUR';\n  static fromCents(cents) { return new Money(cents / 100); }\n  constructor(amount) { this.amount = amount; }\n}\nconst m = Money.fromCents(250);\nconsole.log(m.amount, Money.currency, m.currency);",
    mark: ['static currency', 'static fromCents'],
    result: '2.5 EUR undefined',
    say: 'static properties and methods live on the Money class itself, not on instances like m.',
  },
  {
    name: 'Static block',
    code: "class Config {\n  static env = 'dev';\n  static port;\n  static {\n    Config.port = Config.env === 'dev' ? 3000 : 80;\n  }\n}\nconsole.log(Config.env, Config.port);",
    mark: ['static {'],
    result: 'dev 3000',
    say: 'A static block runs once when the class is evaluated, letting you compute static fields with statements.',
  },
];
