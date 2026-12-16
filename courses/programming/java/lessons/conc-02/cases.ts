// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'race',
    title: 'Two threads, no lock',
    code: 'static int count = 0;\nRunnable add = () -> {\n    for (int i = 0; i < 100_000; i++) count++;\n};\nThread t1 = new Thread(add);\nThread t2 = new Thread(add);\nt1.start(); t2.start();\nt1.join(); t2.join();\nSystem.out.println(count);',
    mark: ['count++'],
    result: '121582',
    say: 'Both threads read, add 1, and write back. Updates overwrite each other, so the final number is below 200000 and changes every run.',
  },
  {
    name: 'synchronized',
    title: 'One shared monitor',
    code: 'static int count = 0;\nstatic final Object lock = new Object();\nRunnable add = () -> {\n    for (int i = 0; i < 100_000; i++) {\n        synchronized (lock) { count++; }\n    }\n};',
    mark: ['synchronized (lock)'],
    result: '200000',
    say: 'Only one thread at a time can hold the monitor of lock. The other thread waits outside until the block exits.',
  },
  {
    name: 'wrong lock',
    title: 'A new lock every time',
    code: 'static int count = 0;\nRunnable add = () -> {\n    for (int i = 0; i < 100_000; i++) {\n        synchronized (new Object()) { count++; }\n    }\n};',
    mark: ['new Object()'],
    result: '189282',
    say: 'Each thread locks its own brand-new Object, so neither thread ever waits for the other. The race comes right back.',
  },
];
