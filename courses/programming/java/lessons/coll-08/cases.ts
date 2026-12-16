// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'thenComparing',
    code: 'record Task(String name, int priority) {}\nvar tasks = new ArrayList<>(List.of(\n    new Task("write", 2),\n    new Task("deploy", 1),\n    new Task("audit", 1)\n));\ntasks.sort(Comparator.comparingInt(Task::priority).thenComparing(Task::name));\nSystem.out.println("sorted tasks: " + tasks);',
    mark: ['Comparator.comparingInt(Task::priority).thenComparing(Task::name)'],
    title: 'Primary key, then tie-breaker',
    result: 'sorted tasks: [Task[name=audit, priority=1], Task[name=deploy, priority=1], Task[name=write, priority=2]]',
    say: 'comparingInt sorts by priority first. When two tasks share priority 1, thenComparing breaks the tie by name.',
  },
  {
    name: 'reversed',
    code: 'tasks.sort(Comparator.comparingInt(Task::priority).reversed().thenComparing(Task::name));\nSystem.out.println("reversed priority: " + tasks);',
    mark: ['.reversed()'],
    title: 'Reverse only the first key',
    result: 'reversed priority: [Task[name=write, priority=2], Task[name=audit, priority=1], Task[name=deploy, priority=1]]',
    say: 'reversed() flips the priority comparator (2 before 1), while thenComparing(Task::name) still sorts names A to Z.',
  },
  {
    name: 'sort List.of',
    code: 'var fixed = List.of(3, 1, 2);\nCollections.sort(fixed);',
    mark: ['Collections.sort(fixed)'],
    title: 'Sorting mutates the list in place',
    result: 'java.lang.UnsupportedOperationException\n\tat java.base/java.util.ImmutableCollections$AbstractImmutableList.sort(ImmutableCollections.java:263)',
    say: 'list.sort(...) and Collections.sort(...) reorder the list in place, so they fail on an unmodifiable list.',
  },
];
