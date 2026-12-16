// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'get and default',
    code: 'var counts = new HashMap<String, Integer>();\ncounts.put("apple", 2);\ncounts.put("banana", 1);\nSystem.out.println("apple=" + counts.get("apple") + " pear=" + counts.getOrDefault("pear", 0));',
    mark: ['getOrDefault("pear", 0)'],
    title: 'Missing keys return null',
    result: 'apple=2 pear=0',
    say: 'get("pear") returns null when the key is absent. getOrDefault supplies 0 instead of null.',
  },
  {
    name: 'merge',
    code: 'counts.merge("apple", 1, Integer::sum);\ncounts.merge("pear", 1, Integer::sum);\nSystem.out.println("after merge: " + counts);',
    mark: ['counts.merge'],
    title: 'Insert or combine in one lookup',
    result: 'after merge: {banana=1, apple=3, pear=1}',
    say: 'merge puts 1 if the key is missing, or runs Integer::sum on the old value and 1 if present. Notice HashMap does not keep insertion order.',
  },
  {
    name: 'collision',
    code: 'System.out.println("Aa=" + "Aa".hashCode() + " BB=" + "BB".hashCode());\nvar col = new HashMap<String, Integer>();\ncol.put("Aa", 1);\ncol.put("BB", 2);\nSystem.out.println("collision map: " + col);',
    mark: ['"Aa".hashCode()', '"BB".hashCode()'],
    title: 'Two keys, same bucket',
    result: 'Aa=2112 BB=2112\ncollision map: {Aa=1, BB=2}',
    say: 'Both strings have hash code 2112, so they land in the same bucket. HashMap stores both entries in that bucket and tells them apart with equals.',
  },
  {
    name: 'unbox null',
    code: 'int missing = counts.get("mango");',
    mark: ['int missing'],
    title: 'Unboxing null throws',
    result: 'java.lang.NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.HashMap.get(Object)" is null',
    say: 'get returns Integer, which is null when the key is missing. Assigning to primitive int calls intValue() on null.',
  },
];
