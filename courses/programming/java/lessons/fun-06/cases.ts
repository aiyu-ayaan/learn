// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'groupingBy',
    code: 'List<String> words = List.of("ant", "bear", "bat", "cat");\nMap<Integer, List<String>> byLen = words.stream()\n    .collect(Collectors.groupingBy(String::length));\nSystem.out.println(byLen);',
    mark: ['Collectors.groupingBy(String::length)'],
    title: 'Group elements into lists by key',
    result: '{3=[ant, bat, cat], 4=[bear]}',
    say: 'groupingBy puts every word into a bucket keyed by its length.',
  },
  {
    name: 'counting',
    code: 'List<String> words = List.of("ant", "bear", "bat", "cat");\nMap<Integer, Long> counts = words.stream()\n    .collect(Collectors.groupingBy(String::length, Collectors.counting()));\nSystem.out.println(counts);',
    mark: ['Collectors.counting()'],
    title: 'Downstream collector',
    result: '{3=3, 4=1}',
    say: 'A second collector summarizes each group instead of keeping a list.',
  },
  {
    name: 'partitioningBy',
    code: 'List<String> words = List.of("ant", "bear", "bat", "cat");\nMap<Boolean, List<String>> part = words.stream()\n    .collect(Collectors.partitioningBy(w -> w.length() > 3));\nSystem.out.println(part);',
    mark: ['Collectors.partitioningBy('],
    title: 'Split into true and false',
    result: '{false=[ant, bat, cat], true=[bear]}',
    say: 'partitioningBy always creates two entries: false and true.',
  },
  {
    name: 'joining',
    code: 'List<String> words = List.of("ant", "bear", "bat", "cat");\nString joined = words.stream()\n    .collect(Collectors.joining(", ", "[", "]"));\nSystem.out.println(joined);',
    mark: ['Collectors.joining(", ", "[", "]")'],
    title: 'Join strings with delimiter, prefix, and suffix',
    result: '[ant, bear, bat, cat]',
    say: 'joining builds a single String with a separator, and optional start and end text.',
  },
  {
    name: 'toMap duplicate',
    code: 'List<String> words = List.of("ant", "bear", "bat");\nMap<Integer, String> m = words.stream()\n    .collect(Collectors.toMap(String::length, w -> w));',
    mark: ['Collectors.toMap(String::length, w -> w)'],
    title: 'Duplicate key without a merge function',
    result: 'Exception in thread "main" java.lang.IllegalStateException: Duplicate key 3 (attempted merging values ant and bat)',
    say: 'Both ant and bat have length 3. Without a merge rule, toMap throws IllegalStateException.',
  },
];
