// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'dead code',
    code: `static void deadCode(int n) {
    for (int i = 0; i < n; i++) {
        long x = (i * 31L) ^ (i >>> 3);
    }
}`,
    mark: ['dead=0 us'],
    title: 'Unused results vanish after warm-up',
    result: `round 0: dead=3701 us
round 1: dead=5812 us
round 2: dead=2 us
round 3: dead=0 us`,
    say: 'In round 0 and 1 the loop ran. Once C2 compiled deadCode, it saw x was never used and deleted the entire loop.',
  },
  {
    name: 'used result',
    code: `static long work(int n) {
    long s = 0;
    for (int i = 0; i < n; i++) {
        s += (i * 31L) ^ (i >>> 3);
    }
    return s;
}`,
    mark: ['used=9437 us', 'used=3334 us'],
    title: 'Cold rounds include compilation cost',
    result: `round 0: used=9437 us (sum=387503250536992)
round 1: used=6798 us (sum=387503250536992)
round 2: used=3572 us (sum=387503250536992)
round 3: used=3334 us (sum=387503250536992)`,
    say: 'Returning and printing s prevents dead-code elimination. Still, round 0 is nearly 3x slower than round 3 because of warm-up.',
  },
  {
    name: 'JMH pattern',
    code: `@Benchmark
public long measureWork() {
    return work(5_000_000);
}`,
    mark: ['@Benchmark', 'return work'],
    title: 'JMH handles warm-up, forks, and consumption',
    result: `Warmup iterations -> Measurement iterations -> Fresh JVM fork`,
    say: 'JMH runs warmup rounds before timing, spawns fresh JVM forks to avoid profile pollution, and feeds returned values to a Blackhole.',
  },
];
