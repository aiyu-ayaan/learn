// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'null and array',
    code: `class Box {
    static { System.out.println("Box initialized"); }
}
Box b = null;
Box[] arr = new Box[3];
System.out.println(arr.length);`,
    mark: ['Box b = null;', 'new Box[3]'],
    title: 'Declaring a variable or array does not initialize Box',
    result: '3',
    say: 'A variable of type Box and an array of Box slots do not need the class to run its static block yet.',
  },
  {
    name: 'constant',
    code: `class A {
    static final int MAX = 10;
    static { System.out.println("A initialized"); }
}
System.out.println(A.MAX);`,
    mark: ['static final int MAX = 10;'],
    title: 'Compile-time constants are inlined',
    result: '10',
    say: 'javac copies the 10 directly into the caller. Reading A.MAX never touches class A at run time.',
  },
  {
    name: 'static field',
    code: `class Box {
    static int count = 0;
    static { System.out.println("Box initialized"); }
}
System.out.println(Box.count);`,
    mark: ['Box.count'],
    title: 'A non-constant static field triggers initialization',
    result: 'Box initialized\n0',
    say: 'Reading or writing a mutable static field is an active use, so the static initializer runs first.',
  },
  {
    name: 'runtime final',
    code: `class B {
    static final String TAG = String.valueOf(10);
    static { System.out.println("B initialized"); }
}
System.out.println(B.TAG);`,
    mark: ['String.valueOf(10)'],
    title: 'A final field computed at run time is not a constant',
    result: 'B initialized\n10',
    say: 'Because String.valueOf(10) must run at load time, the JVM initializes B before reading TAG.',
  },
  {
    name: 'loadClass vs forName',
    code: `ClassLoader.getSystemClassLoader().loadClass("C");
System.out.println("loaded C");
Class.forName("D");`,
    mark: ['loadClass("C")', 'Class.forName("D")'],
    title: 'Loading is not initialization',
    result: 'loaded C\nD initialized',
    say: 'ClassLoader.loadClass loads the bytes without running static blocks. Class.forName(name) initializes the class too.',
  },
];
