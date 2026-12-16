// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'forEach',
    code: 'List<Integer> seq = IntStream.range(0, 8).boxed().toList();\nseq.parallelStream().forEach(n -> System.out.print(n + " "));',
    mark: ['.parallelStream()', '.forEach('],
    title: 'Parallel forEach ignores encounter order',
    result: '4 6 1 2 0 7 5 3',
    say: 'Worker threads print elements as they finish. This order is not reliable and changes from run to run.',
  },
  {
    name: 'forEachOrdered',
    code: 'List<Integer> seq = IntStream.range(0, 8).boxed().toList();\nseq.parallelStream().forEachOrdered(n -> System.out.print(n + " "));',
    mark: ['.forEachOrdered('],
    title: 'Keeping encounter order',
    result: '0 1 2 3 4 5 6 7',
    say: 'forEachOrdered restores the original order, though waiting for earlier elements can reduce parallelism.',
  },
  {
    name: 'shared ArrayList',
    code: 'List<Integer> unsafe = new ArrayList<>();\nIntStream.range(0, 1000).parallel().forEach(unsafe::add);\nSystem.out.println("unsafe size: " + unsafe.size());',
    mark: ['unsafe::add'],
    title: 'Data race on a non-thread-safe list',
    result: 'unsafe size: 745',
    say: 'ArrayList is not thread-safe. Two threads overwrite slots at once, so elements are lost or it throws. The output is not reliable.',
  },
  {
    name: 'toList (safe)',
    code: 'List<Integer> safe = IntStream.range(0, 1000).parallel().boxed().toList();\nSystem.out.println("safe size: " + safe.size());',
    mark: ['.toList()'],
    title: 'Thread-safe reduction',
    result: 'safe size: 1000',
    say: 'toList() or collect(Collectors.toList()) combines per-thread results safely without shared mutation.',
  },
];
