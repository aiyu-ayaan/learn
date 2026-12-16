// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'invariance',
    code: `List<Integer> ints = new ArrayList<>();
List<Number> nums = ints;`,
    mark: ['List<Number> nums = ints;'],
    title: 'List<Integer> is not a List<Number>',
    result: `Main.java:6: error: incompatible types: List<Integer> cannot be converted to List<Number>
        List<Number> nums = ints;
                            ^
1 error`,
    say: 'If this compiled, nums.add(1.5) would put a Double into a List<Integer>. So generic types are invariant.',
  },
  {
    name: 'producer extends',
    code: `static double sum(List<? extends Number> nums) {
    double total = 0;
    for (Number n : nums) total += n.doubleValue();
    return total;
}
List<Integer> ints = List.of(1, 2, 3);
System.out.println(sum(ints));`,
    mark: ['List<? extends Number>'],
    title: 'Read from ? extends Number',
    result: '6.0',
    say: '? extends Number accepts List<Integer>, List<Double> or List<Number>, and guarantees every element is a Number.',
  },
  {
    name: 'cannot add to extends',
    code: `static void put(List<? extends Number> nums) {
    nums.add(1);
}`,
    mark: ['nums.add(1);'],
    title: 'You cannot add to a ? extends list',
    result: `Main.java:5: error: incompatible types: int cannot be converted to CAP#1
        nums.add(1);
                 ^
  where CAP#1 is a fresh type-variable:
    CAP#1 extends Number from capture of ? extends Number
Note: Some messages have been simplified; recompile with -Xdiags:verbose to get full output
1 error`,
    say: 'nums might be a List<Double>, so adding an Integer is unsafe. The compiler blocks every add except null.',
  },
  {
    name: 'consumer super',
    code: `static void addInts(List<? super Integer> out) {
    out.add(1);
    out.add(2);
}
List<Number> nums = new ArrayList<>();
addInts(nums);
System.out.println(nums);`,
    mark: ['List<? super Integer>'],
    title: 'Write Integer into ? super Integer',
    result: '[1, 2]',
    say: '? super Integer accepts List<Integer>, List<Number> or List<Object>. Every one of them can safely hold an Integer.',
  },
];
