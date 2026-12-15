import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: '127', code: 'Integer a = 127, b = 127;\nSystem.out.println(a == b);', mark: ['a == b'], title: 'Two boxes, one object', result: 'true', say: 'Boxing calls Integer.valueOf. It always returns a shared object for -128 to 127, so both variables lead to it.' },
  { name: '128', code: 'Integer a = 128, b = 128;\nSystem.out.println(a == b);', mark: ['a == b'], title: 'Two boxes, two objects', result: 'false', say: 'Outside the shared range, each boxing may make a new object. On this JVM it did, and == compares identity.' },
  { name: 'equals', code: 'Integer a = 128, b = 128;\nSystem.out.println(a.equals(b));', mark: ['a.equals(b)'], title: 'Compare the numbers', result: 'true', say: 'equals compares the numbers inside, not the boxes.' },
  { name: 'int and Integer', code: 'Integer i = Integer.valueOf(1000);\nSystem.out.println(i == 1000);', mark: ['i == 1000'], title: 'One side is a primitive', result: 'true', say: 'When one side is an int, Java unboxes the other side and compares numbers.' },
  { name: 'Long and int', code: 'Long l = 127L;\nSystem.out.println(l.equals(127));', mark: ['l.equals(127)'], title: 'Another box type', result: 'false', say: 'The 127 is boxed as an Integer. A Long is never equal to an Integer.' },
  { name: 'null', code: 'Map<String, Integer> m = new HashMap<>();\nm.put("a", 1);\nint bad = m.get("b");', mark: ['int bad = m.get("b")'], title: 'Unboxing nothing', result: 'NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Map.get(Object)" is null', say: 'get returns null for a missing key. Assigning it to an int unboxes it, and unboxing null throws.' },
];
