// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'generic class + method',
    code: `class Box<T> {
    private final T value;
    Box(T value) { this.value = value; }
    T get() { return value; }
}
static <T> T first(List<T> list) {
    return list.get(0);
}
Box<String> b = new Box<>("hi");
String s = b.get();
int n = first(List.of(10, 20));
System.out.println(s + " " + n);`,
    mark: ['Box<T>', 'new Box<>("hi")', '<T> T first(List<T> list)'],
    title: 'Type parameters and diamond inference',
    result: 'hi 10',
    say: 'Box<String> fixes T to String for that instance. <> lets the compiler infer String, and first infers Integer.',
  },
  {
    name: 'primitive type arg',
    code: `class Box<T> {
    T value;
    Box(T value) { this.value = value; }
}
Box<int> b = new Box<>(5);`,
    mark: ['Box<int>'],
    title: 'Primitives cannot be type arguments',
    result: `Main.java:7: error: unexpected type
        Box<int> b = new Box<>(5);
            ^
  required: reference
  found:    int
1 error`,
    say: 'A type parameter T always stands for a reference type. Use the wrapper Box<Integer> instead.',
  },
];
