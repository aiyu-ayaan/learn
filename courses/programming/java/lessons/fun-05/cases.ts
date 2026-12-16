// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'filter + map',
    code: 'List<String> lines = List.of("java 21", "streams work");\nList<String> upper = lines.stream()\n    .filter(s -> s.contains("21"))\n    .map(String::toUpperCase)\n    .toList();\nSystem.out.println(upper);',
    mark: ['.filter(s -> s.contains("21"))', '.map(String::toUpperCase)'],
    title: 'Keep some, transform each',
    result: '[JAVA 21]',
    say: 'filter drops elements that fail the predicate. map transforms each remaining element 1-to-1.',
  },
  {
    name: 'flatMap',
    code: 'List<String> lines = List.of("java 21", "streams work");\nList<String> words = lines.stream()\n    .flatMap(s -> Arrays.stream(s.split(" ")))\n    .toList();\nSystem.out.println(words);',
    mark: ['.flatMap('],
    title: 'One element becomes zero or more',
    result: '[java, 21, streams, work]',
    say: 'flatMap turns each line into a stream of words and flattens all those streams into one.',
  },
  {
    name: 'distinct + sorted',
    code: 'List<Integer> nums = List.of(3, 1, 2, 3, 2).stream()\n    .distinct()\n    .sorted()\n    .limit(2)\n    .toList();\nSystem.out.println(nums);',
    mark: ['.distinct()', '.sorted()', '.limit(2)'],
    title: 'Stateful operations and limit',
    result: '[1, 2]',
    say: 'distinct removes duplicates and sorted orders the elements before limit(2) takes the first two.',
  },
  {
    name: 'map instead of flatMap',
    code: 'List<String> lines = List.of("java 21", "streams work");\nList<String> words = lines.stream()\n    .map(s -> Arrays.stream(s.split(" ")))\n    .toList();',
    mark: ['.map('],
    title: 'Nested streams',
    result: 'error: incompatible types: List<Stream<String>> cannot be converted to List<String>',
    say: 'map wraps each inner stream as an element, producing Stream<Stream<String>> instead of Stream<String>.',
  },
];
