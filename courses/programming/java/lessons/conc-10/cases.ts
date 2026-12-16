// Results from real runs with javac 21.0.13.1 (--release 21 --enable-preview).
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'ShutdownOnFailure',
    title: 'Fork two subtasks and join both',
    code: 'try (var scope = new StructuredTaskScope.ShutdownOnFailure()) {\n    var user = scope.fork(() -> "ada");\n    var score = scope.fork(() -> 42);\n    scope.join().throwIfFailed();\n    System.out.println(user.get() + " " + score.get());\n}',
    mark: ['StructuredTaskScope.ShutdownOnFailure', 'scope.join().throwIfFailed()'],
    result: 'ada 42',
    say: 'Both subtasks run in virtual threads owned by scope. Leaving the try block guarantees neither subtask outlives the method.',
  },
  {
    name: 'cancellation',
    title: 'One subtask fails, sibling is cancelled',
    code: 'try (var scope = new StructuredTaskScope.ShutdownOnFailure()) {\n    var user = scope.fork(() -> { Thread.sleep(500); return "ada"; });\n    var fail = scope.fork(() -> { throw new IllegalStateException("boom"); });\n    scope.join().throwIfFailed();\n}',
    mark: ['throw new IllegalStateException("boom")', 'throwIfFailed()'],
    result: 'Exception in thread "main" java.util.concurrent.ExecutionException: java.lang.IllegalStateException: boom\n\tat Main.main(Main.java:13)',
    say: 'As soon as fail throws, ShutdownOnFailure interrupts user so you do not wait 500 ms for a result you will discard.',
  },
  {
    name: 'without preview',
    title: 'Compiling without --enable-preview in Java 21',
    code: 'javac Main.java',
    mark: ['javac Main.java'],
    result: 'Main.java:1: error: StructuredTaskScope is a preview API and is disabled by default.\n  (use --enable-preview to enable preview APIs)',
    say: 'StructuredTaskScope is a preview feature in Java 21. Compile with --release 21 --enable-preview and run with --enable-preview.',
  },
];
