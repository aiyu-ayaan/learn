// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'no terminal',
    code: 'List<String> names = List.of("ada", "bob", "claire", "dan");\nnames.stream()\n    .filter(s -> {\n        System.out.println("filter " + s);\n        return s.length() > 3;\n    });',
    mark: ['.filter('],
    title: 'No terminal operation',
    result: '(nothing printed)',
    say: 'filter is an intermediate operation. Without a terminal operation at the end, the stream never pulls a single element.',
  },
  {
    name: 'findFirst',
    code: 'List<String> names = List.of("ada", "bob", "claire", "dan");\nString first = names.stream()\n    .filter(s -> {\n        System.out.println("filter " + s);\n        return s.length() > 3;\n    })\n    .findFirst()\n    .orElse("");\nSystem.out.println("found " + first);',
    mark: ['.findFirst()'],
    title: 'Short-circuiting at the first match',
    result: 'filter ada\nfilter bob\nfilter claire\nfound claire',
    say: 'findFirst stops as soon as claire passes the filter. dan is never even inspected.',
  },
  {
    name: 'toList',
    code: 'List<String> names = List.of("ada", "bob", "claire", "dan");\nList<String> all = names.stream()\n    .filter(s -> {\n        System.out.println("filter " + s);\n        return s.length() > 3;\n    })\n    .toList();\nSystem.out.println(all);',
    mark: ['.toList()'],
    title: 'Collecting every match',
    result: 'filter ada\nfilter bob\nfilter claire\nfilter dan\n[claire]',
    say: 'toList needs every matching element, so the pipeline runs through all four names.',
  },
  {
    name: 'reused stream',
    code: 'Stream<String> s = List.of("a", "b").stream();\nSystem.out.println(s.count());\nSystem.out.println(s.toList());',
    mark: ['s.toList()'],
    title: 'Using a stream twice',
    result: '2\nException in thread "main" java.lang.IllegalStateException: stream has already been operated upon or closed',
    say: 'A stream is single-use. Once a terminal operation runs, the stream is consumed and cannot be used again.',
  },
];
