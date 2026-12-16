// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'ReentrantLock',
    title: 'Explicit lock and unlock',
    code: 'static final ReentrantLock lock = new ReentrantLock();\nlock.lock();\ntry {\n    count++;\n} finally {\n    lock.unlock();\n}',
    mark: ['finally', 'lock.unlock()'],
    result: '200000',
    say: 'Unlike synchronized, ReentrantLock does not unlock automatically when a block ends. Always put unlock() in finally.',
  },
  {
    name: 'Condition',
    title: 'Wait until a condition is true',
    code: 'lock.lock();\ntry {\n    while (!done) ready.await();\n    System.out.println("go");\n} finally {\n    lock.unlock();\n}',
    mark: ['while (!done) ready.await()'],
    result: 'go',
    say: 'await() releases the lock and parks the thread until another thread calls ready.signal() while holding the same lock. Always check the condition in a while loop.',
  },
  {
    name: 'fair lock',
    title: 'Longest-waiting thread goes next',
    code: 'ReentrantLock fair = new ReentrantLock(true);',
    mark: ['true'],
    result: 'grants access in FIFO order',
    say: 'A non-fair lock (the default) lets a newly arriving thread barge ahead of queued threads for higher throughput. Passing true gives strict first-in, first-out fairness.',
  },
  {
    name: 'await without lock',
    title: 'Calling await() unlocked',
    code: 'ReentrantLock lock = new ReentrantLock();\nCondition ready = lock.newCondition();\nready.await();',
    mark: ['ready.await()'],
    result: 'Exception in thread "main" java.lang.IllegalMonitorStateException\n\tat Main.main(Main.java:8)',
    say: 'A Condition belongs to its lock. Calling await() or signal() without holding lock throws IllegalMonitorStateException.',
  },
];
