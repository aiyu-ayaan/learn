// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'ConcurrentHashMap',
    title: 'Atomic map updates',
    code: 'var counts = new ConcurrentHashMap<String, Integer>();\nRunnable work = () -> {\n    for (int i = 0; i < 10_000; i++) {\n        counts.merge("hits", 1, Integer::sum);\n    }\n};\n// two threads run work, then join\nSystem.out.println(counts.get("hits"));',
    mark: ['counts.merge("hits", 1, Integer::sum)'],
    result: '20000',
    say: 'merge() computes and stores the new value atomically per key, so two threads never lose an update.',
  },
  {
    name: 'BlockingQueue',
    title: 'Producer and consumer handoff',
    code: 'BlockingQueue<String> q = new ArrayBlockingQueue<>(2);\nq.put("a");\nq.put("b");\nSystem.out.println(q.take() + " " + q.take());',
    mark: ['q.put', 'q.take()'],
    result: 'a b',
    say: 'put() waits if the queue is full; take() waits if the queue is empty. No manual wait/notify needed.',
  },
  {
    name: 'HashMap while looping',
    title: 'Modifying a HashMap during iteration',
    code: 'Map<String, Integer> m = new HashMap<>();\nm.put("a", 1);\nm.put("b", 2);\nfor (String k : m.keySet()) {\n    if (k.equals("a")) m.remove(k);\n}',
    mark: ['m.remove(k)'],
    result: 'Exception in thread "main" java.util.ConcurrentModificationException\n\tat Main.main(Main.java:9)',
    say: 'HashMap tracks structural edits and fails fast with ConcurrentModificationException if modified during a for-each loop.',
  },
];
