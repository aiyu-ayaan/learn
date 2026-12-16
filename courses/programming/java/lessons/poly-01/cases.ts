// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'construction order',
    code: `class Account {
    String owner = init("Account field");
    Account(String owner) {
        System.out.println("Account constructor");
        this.owner = owner;
    }
    static String init(String msg) {
        System.out.println(msg);
        return "";
    }
}
class SavingsAccount extends Account {
    int rate = initInt("SavingsAccount field");
    SavingsAccount(String owner, int rate) {
        super(owner);
        System.out.println("SavingsAccount constructor");
        this.rate = rate;
    }
    static int initInt(String msg) {
        System.out.println(msg);
        return 0;
    }
}
SavingsAccount s = new SavingsAccount("ada", 5);
System.out.println(s.owner + " " + s.rate + "%");`,
    mark: ['super(owner);'],
    title: 'Parent builds before child',
    result: `Account field
Account constructor
SavingsAccount field
SavingsAccount constructor
ada 5%`,
    say: 'First super(owner) runs Account field initialisers and the Account constructor. Only then do SavingsAccount fields and constructor run.',
  },
  {
    name: 'super not first',
    code: `class Account {
    String owner;
    Account(String owner) { this.owner = owner; }
}
class SavingsAccount extends Account {
    int rate;
    SavingsAccount(String owner, int rate) {
        this.rate = rate;
        super(owner);
    }
}`,
    mark: ['super(owner);'],
    title: 'super(...) must be the first statement',
    result: `Main.java:10: error: call to super must be first statement in constructor
            super(owner);
                 ^
1 error`,
    say: 'The parent part of the object must be ready before the subclass touches any of its own fields.',
  },
  {
    name: 'final class',
    code: `final class Account {}
class SavingsAccount extends Account {}`,
    mark: ['final class Account'],
    title: 'final stops inheritance',
    result: `Main.java:3: error: cannot inherit from final Account
    static class SavingsAccount extends Account {}
                                        ^
1 error`,
    say: 'String and Integer are final for this reason: nobody can make a subclass that breaks their guarantees.',
  },
];
