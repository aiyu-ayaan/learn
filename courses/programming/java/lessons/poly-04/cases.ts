// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'default, static, private',
    code: `interface Named {
    String name();
    default String label() { return bracket(name()); }
    private String bracket(String s) { return "[" + s + "]"; }
    static String empty() { return "[]"; }
}
interface Priced {
    int cents();
    default String formatted() { return cents() + "c"; }
}
class Book implements Named, Priced {
    private final String title;
    private final int cents;
    Book(String title, int cents) { this.title = title; this.cents = cents; }
    @Override public String name() { return title; }
    @Override public int cents() { return cents; }
}
Book b = new Book("Java", 2500);
System.out.println(b.label() + " " + b.formatted());
System.out.println(Named.empty());`,
    mark: ['default String label()', 'private String bracket', 'static String empty()'],
    title: 'Multiple interfaces with helpers',
    result: `[Java] 2500c
[]`,
    say: 'Book implements both Named and Priced. default methods use private helpers, and static methods are called on the interface name.',
  },
  {
    name: 'default conflict',
    code: `interface A {
    default String label() { return "A"; }
}
interface B {
    default String label() { return "B"; }
}
class C implements A, B {}`,
    mark: ['class C implements A, B {}'],
    title: 'Two defaults with the same signature',
    result: `Main.java:8: error: types A and B are incompatible;
    static class C implements A, B {}
           ^
  class C inherits unrelated defaults for label() from types A and B
1 error`,
    say: 'Java will not guess between A.label() and B.label(). Class C must override label() itself.',
  },
  {
    name: 'resolve with super',
    code: `interface A {
    default String label() { return "A"; }
}
interface B {
    default String label() { return "B"; }
}
class C implements A, B {
    @Override
    public String label() {
        return A.super.label() + "+" + B.super.label();
    }
}
System.out.println(new C().label());`,
    mark: ['A.super.label()', 'B.super.label()'],
    title: 'Pick or combine defaults explicitly',
    result: 'A+B',
    say: 'InterfaceName.super.method() lets C call either or both default implementations.',
  },
];
