// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'index lookup',
    code: 'List<String> byIndex = new ArrayList<>(List.of("red", "green", "blue"));\nSystem.out.println("index 1: " + byIndex.get(1));',
    mark: ['new ArrayList<>', 'byIndex.get(1)'],
    title: 'ArrayList for positional access',
    result: 'index 1: green',
    say: 'When you read by index or append to the end, ArrayList takes O(1) time and uses compact memory.',
  },
  {
    name: 'dedup + order',
    code: 'Set<String> unique = new LinkedHashSet<>(List.of("b", "a", "b", "c"));\nSystem.out.println("unique in order: " + unique);',
    mark: ['new LinkedHashSet<>'],
    title: 'LinkedHashSet keeps first-seen order',
    result: 'unique in order: [b, a, c]',
    say: 'If you need uniqueness without losing insertion order, LinkedHashSet gives O(1) membership plus predictable iteration.',
  },
  {
    name: 'range lookup',
    code: 'NavigableMap<Integer, String> ranges = new TreeMap<>();\nranges.put(0, "F");\nranges.put(60, "D");\nranges.put(80, "B");\nSystem.out.println("score 75 grade: " + ranges.floorEntry(75).getValue());',
    mark: ['new TreeMap<>()', 'ranges.floorEntry(75)'],
    title: 'TreeMap for nearest key and ranges',
    result: 'score 75 grade: D',
    say: 'HashMap cannot find the nearest key below 75. TreeMap finds floorEntry(75) in O(log n).',
  },
  {
    name: 'FIFO queue',
    code: 'Deque<String> queue = new ArrayDeque<>();\nqueue.offer("job1");\nqueue.offer("job2");\nSystem.out.println("next job: " + queue.poll());',
    mark: ['new ArrayDeque<>()'],
    title: 'ArrayDeque for queues and stacks',
    result: 'next job: job1',
    say: 'ArrayDeque adds and removes at both ends in O(1) without node allocations.',
  },
];
