// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'G1 (default)',
    code: `java -Xmx32m -Xlog:gc Main`,
    mark: ['Using G1', 'Pause Young'],
    title: 'G1 balances short pauses and throughput',
    result: `[0.003s][info][gc] Using G1
[0.038s][info][gc] GC(0) Pause Young (Normal) (G1 Evacuation Pause) 16M->2M(32M) 1.231ms
[0.041s][info][gc] GC(1) Pause Young (Normal) (G1 Evacuation Pause) 19M->4M(32M) 1.345ms
kept: 20`,
    say: 'G1 splits the heap into regions and collects young regions in brief stop-the-world pauses.',
  },
  {
    name: 'Parallel',
    code: `java -Xmx32m -XX:+UseParallelGC -Xlog:gc Main`,
    mark: ['Using Parallel'],
    title: 'Parallel GC optimizes total throughput',
    result: `[0.003s][info][gc] Using Parallel
[0.033s][info][gc] GC(0) Pause Young (Allocation Failure) 9M->2M(31M) 1.968ms
[0.035s][info][gc] GC(1) Pause Young (Allocation Failure) 10M->2M(31M) 0.988ms
kept: 20`,
    say: 'Parallel GC uses multiple threads during pauses to finish work fast, trading away pause-time predictability on large heaps.',
  },
  {
    name: 'Generational ZGC',
    code: `java -Xmx128m -XX:+UseZGC -XX:+ZGenerational -Xlog:gc Main`,
    mark: ['Using The Z Garbage Collector', 'Major Collection'],
    title: 'ZGC collects concurrently with sub-millisecond pauses',
    result: `[0.031s][info][gc] Using The Z Garbage Collector
[0.063s][info][gc] GC(0) Major Collection (Warmup)
kept: 20
[0.093s][info][gc] GC(0) Major Collection (Warmup) 14M(11%)->56M(44%) 0.030s`,
    say: 'ZGC moves objects concurrently while your threads keep running, so pauses stay tiny when the heap has headroom.',
  },
  {
    name: 'ZGC tight heap',
    code: `java -Xmx32m -XX:+UseZGC -XX:+ZGenerational -Xlog:gc Main`,
    mark: ['Allocation Stall', 'OutOfMemoryError'],
    title: 'Concurrent collectors need heap headroom',
    result: `[0.087s][info][gc] Allocation Stall (main) 8.307ms
...
Exception in thread "main" java.lang.OutOfMemoryError: Java heap space
	at Main.main(Main.java:8)`,
    say: 'When the heap is too tight for concurrent work, ZGC stalls allocating threads and can run out of space where G1 fits.',
  },
];
