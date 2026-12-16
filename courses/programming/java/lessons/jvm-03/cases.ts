// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'warm-up',
    code: `java -XX:+PrintCompilation Main`,
    mark: ['made not entrant'],
    title: 'Tiered compilation promotes hot methods',
    result: `48    5       2       Main::addOne (4 bytes)
48    6       4       Main::addOne (4 bytes)
48    5       2       Main::addOne (4 bytes)   made not entrant
49    7 %     3       Main::sumLoop @ 4 (25 bytes)
49    9 %     4       Main::sumLoop @ 4 (25 bytes)`,
    say: 'Hot methods start in the interpreter, move to tier 2 or 3 (C1), and then tier 4 (C2). Old versions are marked not entrant.',
  },
  {
    name: 'inlining',
    code: `java -XX:+UnlockDiagnosticVMOptions -XX:+PrintInlining Main`,
    mark: ['inline (hot)'],
    title: 'Small hot calls are pasted into the caller',
    result: `                              @ 11   Main::addOne (4 bytes)   inline
                              @ 11   Main::addOne (4 bytes)   inline (hot)`,
    say: 'Inlining removes the call overhead of addOne and lets the C2 compiler optimize across the boundary.',
  },
  {
    name: 'deoptimisation',
    code: `Op add = new Add();
for (int i = 0; i < 5; i++) run(add, 50_000);
Op sub = new Sub();
run(sub, 50_000);`,
    mark: ['made not entrant'],
    title: 'A new subclass invalidates a speculative optimization',
    result: `19    9 %     3       Deopt::run @ 5 (31 bytes)
19   11 %     4       Deopt::run @ 5 (31 bytes)
30   10       3       Deopt::run (31 bytes)   made not entrant
30   85       4       Deopt::run (31 bytes)
30   11 %     4       Deopt::run @ 5 (31 bytes)   made not entrant`,
    say: 'While only Add was seen, the JIT could inline Add.apply. When Sub arrived, the JVM deoptimised and recompiled run.',
  },
];
