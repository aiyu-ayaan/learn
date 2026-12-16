// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'orElse',
    code: 'Optional<String> missing = Optional.empty();\nSystem.out.println(missing.orElse("none"));',
    mark: ['missing.orElse("none")'],
    title: 'Default when empty',
    result: 'none',
    say: 'orElse returns the fallback value when the Optional is empty.',
  },
  {
    name: 'map + orElse',
    code: 'Optional<String> present = Optional.of("claire");\nSystem.out.println(present.map(String::toUpperCase).orElse("NONE"));',
    mark: ['.map(String::toUpperCase)'],
    title: 'Transform only if present',
    result: 'CLAIRE',
    say: 'map transforms the value inside if present, or keeps the Optional empty if not.',
  },
  {
    name: 'orElse vs orElseGet',
    code: 'Optional<String> present = Optional.of("ready");\nSystem.out.println(present.orElse(expensive()));\nSystem.out.println("---");\nSystem.out.println(present.orElseGet(() -> expensive()));',
    mark: ['expensive()', '() -> expensive()'],
    title: 'Eager vs lazy fallback',
    result: 'expensive called\nready\n---\nready',
    say: 'orElse evaluates its argument even when a value is present. orElseGet only calls the Supplier when empty.',
  },
  {
    name: 'empty.get()',
    code: 'Optional<String> empty = Optional.empty();\nSystem.out.println(empty.get());',
    mark: ['empty.get()'],
    title: 'Calling get on an empty Optional',
    result: 'Exception in thread "main" java.util.NoSuchElementException: No value present',
    say: 'Calling get() without checking or using orElse throws NoSuchElementException.',
  },
];
