// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'same runtime class',
    code: `List<String> a = new ArrayList<>();
List<Integer> b = new ArrayList<>();
System.out.println(a.getClass() == b.getClass());
System.out.println(a.getClass().getName());`,
    mark: ['a.getClass() == b.getClass()'],
    title: 'Type arguments are gone at run time',
    result: `true
java.util.ArrayList`,
    say: 'Both variables point to plain java.util.ArrayList objects. The JVM does not store <String> or <Integer> on the instance.',
  },
  {
    name: 'no instanceof List<String>',
    code: `static boolean check(Object o) {
    return o instanceof List<String>;
}`,
    mark: ['o instanceof List<String>'],
    title: 'Cannot test a generic type argument at run time',
    result: `Main.java:5: error: Object cannot be safely cast to List<String>
        return o instanceof List<String>;
               ^
1 error`,
    say: 'At run time the object is just a List, so the JVM cannot tell List<String> apart from List<Integer>.',
  },
  {
    name: 'same erasure clash',
    code: `static void show(List<String> a) {}
static void show(List<Integer> b) {}`,
    mark: ['show(List<Integer> b)'],
    title: 'Overloads collapse to the same signature',
    result: `Main.java:5: error: name clash: show(List<Integer>) and show(List<String>) have the same erasure
    static void show(List<Integer> b) {}
                ^
1 error`,
    say: 'After erasure both methods become show(List), so the class cannot contain both.',
  },
];
