// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'ArrayDeque queue',
    code: 'Deque<String> q = new ArrayDeque<>();\nq.offerLast("first");\nq.offerLast("second");\nSystem.out.println("queue poll: " + q.pollFirst() + ", rest: " + q);',
    mark: ['offerLast', 'pollFirst()'],
    title: 'First in, first out',
    result: 'queue poll: first, rest: [second]',
    say: 'ArrayDeque uses a circular array with head and tail indexes. Adding at the tail and removing from the head both take one step, with no shifting.',
  },
  {
    name: 'ArrayDeque stack',
    code: 'Deque<String> stack = new ArrayDeque<>();\nstack.push("bottom");\nstack.push("top");\nSystem.out.println("stack pop: " + stack.pop() + ", rest: " + stack);',
    mark: ['push', 'pop()'],
    title: 'Last in, first out',
    result: 'stack pop: top, rest: [bottom]',
    say: 'push adds to the front and pop removes from the front. Java recommends ArrayDeque over the legacy Stack class.',
  },
  {
    name: 'LinkedList null',
    code: 'var ll = new LinkedList<String>();\nll.add(null);\nSystem.out.println("linkedList with null: " + ll);',
    mark: ['ll.add(null)'],
    title: 'LinkedList allows null',
    result: 'linkedList with null: [null]',
    say: 'Each element in LinkedList sits in a separate node object with prev and next references. A node can hold null.',
  },
  {
    name: 'ArrayDeque null',
    code: 'Deque<String> q = new ArrayDeque<>();\nq.offer(null);',
    mark: ['q.offer(null)'],
    title: 'ArrayDeque forbids null',
    result: 'java.lang.NullPointerException\n\tat java.base/java.util.ArrayDeque.addLast(ArrayDeque.java:302)',
    say: 'ArrayDeque uses null internally to mark empty slots in its circular array, so it rejects null elements immediately.',
  },
];
