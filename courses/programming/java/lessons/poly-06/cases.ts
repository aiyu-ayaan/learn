// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'instanceof pattern',
    code: `static String check(Object obj) {
    if (obj instanceof String s && s.length() > 2) {
        return "long: " + s;
    }
    return "other";
}
System.out.println(check("hi"));
System.out.println(check("hello"));`,
    mark: ['obj instanceof String s && s.length() > 2'],
    title: 'Test, bind and guard in one expression',
    result: `other
long: hello`,
    say: 's is in scope only when instanceof succeeds, so && can use s.length() right away.',
  },
  {
    name: 'record patterns + when',
    code: `sealed interface Shape permits Circle, Rect {}
record Circle(double r) implements Shape {}
record Rect(double w, double h) implements Shape {}

static String describe(Shape s) {
    return switch (s) {
        case Circle(double r) when r <= 0 -> "empty circle";
        case Circle(double r) -> "circle r=" + r;
        case Rect(double w, double h) when w == h -> "square " + w;
        case Rect(double w, double h) -> "rect " + w + "x" + h;
    };
}
System.out.println(describe(new Circle(0)));
System.out.println(describe(new Circle(2)));
System.out.println(describe(new Rect(3, 3)));
System.out.println(describe(new Rect(3, 4)));`,
    mark: ['case Circle(double r) when r <= 0', 'case Rect(double w, double h) when w == h'],
    title: 'Deconstruct records and add guards',
    result: `empty circle
circle r=2.0
square 3.0
rect 3.0x4.0`,
    say: 'A record pattern unpacks the components into local variables. A when guard narrows a case further.',
  },
  {
    name: 'dominated case',
    code: `static String describe(Shape s) {
    return switch (s) {
        case Circle(double r) -> "circle";
        case Circle(double r) when r <= 0 -> "empty";
        case Rect(double w, double h) -> "rect";
    };
}`,
    mark: ['case Circle(double r) when r <= 0'],
    title: 'More specific case must come first',
    result: `Main.java:9: error: this case label is dominated by a preceding case label
            case Circle(double r) when r <= 0 -> "empty";
                 ^
1 error`,
    say: 'The unguarded Circle(double r) already matches every Circle, so the guarded case below it can never run.',
  },
];
