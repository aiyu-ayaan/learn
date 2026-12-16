// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'covariant array',
    code: `String[] words = new String[1];
Object[] objs = words;
objs[0] = 42;`,
    mark: ['Object[] objs = words;', 'objs[0] = 42;'],
    title: 'Arrays know their element type at run time',
    result: `Exception in thread "main" java.lang.ArrayStoreException: java.lang.Integer
	at Main.main(Main.java:5)`,
    say: 'words remembers it is a String[] at run time, so storing 42 through Object[] fails immediately with ArrayStoreException.',
  },
  {
    name: 'no generic array',
    code: `List<String>[] arr = new List<String>[2];`,
    mark: ['new List<String>[2]'],
    title: 'Cannot create a generic array',
    result: `Main.java:5: error: generic array creation
        List<String>[] arr = new List<String>[2];
                             ^
1 error`,
    say: 'Because <String> is erased, the array could not catch storing a List<Integer> at run time. So javac forbids new List<String>[2].',
  },
  {
    name: 'heap pollution',
    code: `static void pollute(List<String>... lists) {
    Object[] arr = lists;
    arr[0] = List.of(42);
    String s = lists[0].get(0);
}
pollute(new ArrayList<>());`,
    mark: ['List<String>... lists', 'arr[0] = List.of(42);'],
    title: 'Varargs creates a generic array behind the scenes',
    result: `Main.java:4: warning: [unchecked] Possible heap pollution from parameterized vararg type List<String>
    static void pollute(List<String>... lists) {
                                        ^
Exception in thread "main" java.lang.ClassCastException: class java.lang.Integer cannot be cast to class java.lang.String
	at Main.pollute(Main.java:7)`,
    say: 'A List<Integer> slipped into a List<String> variable without an ArrayStoreException, crashing later on the hidden cast to String.',
  },
];
