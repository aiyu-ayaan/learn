// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'add and get',
    code: 'var list = new ArrayList<String>();\nlist.add("a");\nlist.add("b");\nlist.add("c");\nSystem.out.println("size=" + list.size() + " get(1)=" + list.get(1));',
    mark: ['list.size()', 'list.get(1)'],
    title: 'Size counts elements, not capacity',
    result: 'size=3 get(1)=b',
    say: 'ArrayList stores elements in an internal array. Index 1 reads slot 1 directly, and size() counts only the filled slots.',
  },
  {
    name: 'initial capacity',
    code: 'var pre = new ArrayList<Integer>(100);\nSystem.out.println("pre size=" + pre.size());',
    mark: ['new ArrayList<Integer>(100)'],
    title: 'Capacity is room, not elements',
    result: 'pre size=0',
    say: 'Passing 100 allocates a backing array of length 100 right away, so adding 100 items needs no resize. The list itself is still empty.',
  },
  {
    name: 'remove int vs Integer',
    code: 'var nums = new ArrayList<>(List.of(10, 20, 30));\nnums.remove(1);\nSystem.out.println("after remove(1): " + nums);\nnums.remove(Integer.valueOf(30));\nSystem.out.println("after remove(Integer.valueOf(30)): " + nums);',
    mark: ['nums.remove(1)', 'nums.remove(Integer.valueOf(30))'],
    title: 'Index against value',
    result: 'after remove(1): [10, 30]\nafter remove(Integer.valueOf(30)): [10]',
    say: 'remove(int) deletes by position and shifts later elements left. To remove the number 30 by value, pass an Integer object.',
  },
  {
    name: 'subList view',
    code: 'var letters = new ArrayList<>(List.of("a", "b", "c", "d"));\nvar mid = letters.subList(1, 3);\nmid.set(0, "B");\nSystem.out.println("letters after subList set: " + letters);',
    mark: ['letters.subList(1, 3)', 'mid.set(0, "B")'],
    title: 'A slice shares the backing array',
    result: 'letters after subList set: [a, B, c, d]',
    say: 'subList does not copy the elements. Writing to mid changes the backing array of letters.',
  },
];
