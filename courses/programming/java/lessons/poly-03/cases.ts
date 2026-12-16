// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'abstract + subclass',
    code: `abstract class Shape {
    final String name;
    Shape(String name) { this.name = name; }
    abstract double area();
    String label() { return name + ": " + area(); }
}
class Rect extends Shape {
    final double w, h;
    Rect(double w, double h) { super("rect"); this.w = w; this.h = h; }
    @Override
    double area() { return w * h; }
}`,
    mark: ['abstract class Shape', 'abstract double area();'],
    title: 'Shared state and a required method',
    result: 'rect: 12.0',
    say: 'Shape holds the name field and label(). Each subclass must supply area(), and label() calls it.',
  },
  {
    name: 'new Shape()',
    code: `abstract class Shape {
    abstract double area();
}
Shape s = new Shape();`,
    mark: ['new Shape()'],
    title: 'Cannot instantiate an abstract class',
    result: `Main.java:6: error: Shape is abstract; cannot be instantiated
        Shape s = new Shape();
                  ^
1 error`,
    say: 'Shape is incomplete because area() has no body, so Java forbids creating a bare Shape.',
  },
  {
    name: 'missing override',
    code: `abstract class Shape {
    abstract double area();
}
class Circle extends Shape {}`,
    mark: ['class Circle extends Shape {}'],
    title: 'Concrete subclass must implement area()',
    result: `Main.java:5: error: Circle is not abstract and does not override abstract method area() in Shape
    static class Circle extends Shape {}
           ^
1 error`,
    say: 'Either Circle implements area(), or Circle itself must be marked abstract.',
  },
];
