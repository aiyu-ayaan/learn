// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'three sets',
    code: 'var words = List.of("pear", "apple", "pear", "banana");\nSystem.out.println("HashSet: " + new HashSet<>(words));\nSystem.out.println("LinkedHashSet: " + new LinkedHashSet<>(words));\nSystem.out.println("TreeSet: " + new TreeSet<>(words));',
    mark: ['HashSet', 'LinkedHashSet', 'TreeSet'],
    title: 'Same elements, three orders',
    result: 'HashSet: [banana, apple, pear]\nLinkedHashSet: [pear, apple, banana]\nTreeSet: [apple, banana, pear]',
    say: 'All three drop the duplicate "pear". HashSet gives hash order, LinkedHashSet keeps first-seen order, and TreeSet sorts.',
  },
  {
    name: 'intersection',
    code: 'var a = new HashSet<>(Set.of("java", "rust", "go"));\nvar b = Set.of("rust", "python");\na.retainAll(b);\nSystem.out.println("intersection: " + a);',
    mark: ['a.retainAll(b)'],
    title: 'Set math in place',
    result: 'intersection: [rust]',
    say: 'retainAll keeps only elements also in b (intersection). addAll gives union, and removeAll gives difference.',
  },
  {
    name: 'equals vs compareTo',
    code: 'var bdHash = new HashSet<java.math.BigDecimal>();\nbdHash.add(new java.math.BigDecimal("2.0"));\nbdHash.add(new java.math.BigDecimal("2.00"));\nvar bdTree = new TreeSet<java.math.BigDecimal>();\nbdTree.add(new java.math.BigDecimal("2.0"));\nbdTree.add(new java.math.BigDecimal("2.00"));\nSystem.out.println("HashSet BigDecimal size=" + bdHash.size() + " TreeSet size=" + bdTree.size());',
    mark: ['bdHash.size()', 'bdTree.size()'],
    title: 'HashSet uses equals, TreeSet uses compareTo',
    result: 'HashSet BigDecimal size=2 TreeSet size=1',
    say: 'For BigDecimal, equals checks scale so "2.0" != "2.00", while compareTo returns 0. HashSet keeps both; TreeSet treats them as duplicates.',
  },
  {
    name: 'Set.of duplicate',
    code: 'var s = Set.of("a", "a");',
    mark: ['Set.of("a", "a")'],
    title: 'Set.of rejects duplicates',
    result: 'java.lang.IllegalArgumentException: duplicate element: a',
    say: 'new HashSet<>(list) silently ignores duplicates. Set.of treats a duplicate argument as a bug and throws immediately.',
  },
];
