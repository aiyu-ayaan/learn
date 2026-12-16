// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'try-with-resources',
    title: 'Submit tasks and wait on close()',
    code: 'try (ExecutorService pool = Executors.newFixedThreadPool(2)) {\n    Future<Integer> a = pool.submit(() -> 20 + 1);\n    Future<Integer> b = pool.submit(() -> 20 + 1);\n    System.out.println(a.get() + b.get());\n}',
    mark: ['try (ExecutorService pool =', 'a.get() + b.get()'],
    result: '42',
    say: 'In Java 21, ExecutorService is AutoCloseable. Exiting the try block calls close(), which shuts down the pool and waits for running tasks.',
  },
  {
    name: 'submit after shutdown',
    title: 'Submitting to a shut-down pool',
    code: 'ExecutorService pool = Executors.newFixedThreadPool(2);\npool.shutdown();\npool.submit(() -> 1);',
    mark: ['pool.shutdown()', 'pool.submit(() -> 1)'],
    result: 'Exception in thread "main" java.util.concurrent.RejectedExecutionException: ...',
    say: 'shutdown() stops the pool from accepting new tasks while letting submitted tasks finish. Any new submit() throws RejectedExecutionException.',
  },
];
