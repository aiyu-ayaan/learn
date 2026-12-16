// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'chain & combine',
    title: 'Combine two async steps',
    code: 'CompletableFuture<Integer> price = CompletableFuture.supplyAsync(() -> 20);\nCompletableFuture<Integer> tax = CompletableFuture.supplyAsync(() -> 3);\nint total = price\n    .thenCombine(tax, Integer::sum)\n    .thenApply(n -> n * 2)\n    .join();\nSystem.out.println(total);',
    mark: ['thenCombine', 'thenApply'],
    result: '46',
    say: 'price and tax run in parallel; thenCombine waits for both, thenApply transforms the sum, and join() blocks once at the end.',
  },
  {
    name: 'exceptionally',
    title: 'Recover from a failed stage',
    code: 'CompletableFuture<Integer> bad = CompletableFuture.supplyAsync(() -> {\n    throw new IllegalStateException("offline");\n});\nSystem.out.println(bad.exceptionally(ex -> 0).join());',
    mark: ['exceptionally(ex -> 0)'],
    result: '0',
    say: 'exceptionally() catches a failure in any earlier stage and supplies a fallback value.',
  },
  {
    name: 'unhandled failure',
    title: 'join() on a failed future',
    code: 'CompletableFuture<Integer> bad = CompletableFuture.supplyAsync(() -> {\n    throw new IllegalStateException("offline");\n});\nbad.join();',
    mark: ['bad.join()'],
    result: 'Exception in thread "main" java.util.concurrent.CompletionException: java.lang.IllegalStateException: offline\n\tat Main.lambda$main$0(Main.java:6)',
    say: 'Without exceptionally() or handle(), join() throws an unchecked CompletionException wrapping the original cause.',
  },
];
