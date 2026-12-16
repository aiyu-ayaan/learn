// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'sealed + switch',
    code: `sealed interface Shape permits Circle, Rect {}
record Circle(double r) implements Shape {}
record Rect(double w, double h) implements Shape {}

static double area(Shape s) {
    return switch (s) {
        case Circle c -> Math.PI * c.r() * c.r();
        case Rect r -> r.w() * r.h();
    };
}
System.out.println(area(new Rect(3, 4)));`,
    mark: ['sealed interface Shape permits Circle, Rect'],
    title: 'No default needed when all cases are listed',
    result: '12.0',
    say: 'Because Shape permits only Circle and Rect, the compiler knows the switch covers every possible Shape.',
  },
  {
    name: 'unpermitted',
    code: `sealed interface Shape permits Circle {}
record Circle(double r) implements Shape {}
record Triangle(double b, double h) implements Shape {}`,
    mark: ['Triangle(double b, double h) implements Shape'],
    title: 'Outsiders cannot implement a sealed type',
    result: `Main.java:4: error: class is not allowed to extend sealed class: Shape (as it is not listed in its 'permits' clause)
    record Triangle(double b, double h) implements Shape {}
    ^
1 error`,
    say: 'Triangle is not in permits, so the compiler rejects it.',
  },
  {
    name: 'missing modifier',
    code: `sealed interface Shape permits Circle {}
class Circle implements Shape {}`,
    mark: ['class Circle implements Shape {}'],
    title: 'Permitted classes must state their own rule',
    result: `Main.java:3: error: sealed, non-sealed or final modifiers expected
    static class Circle implements Shape {}
           ^
1 error`,
    say: 'A permitted class must be final, sealed or non-sealed. A record is implicitly final, so it needs no modifier.',
  },
];
