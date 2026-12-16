// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'inheritance bug',
    code: `class BadCountingSet extends HashSet<String> {
    int added = 0;
    @Override public boolean add(String s) { added++; return super.add(s); }
    @Override public boolean addAll(Collection<? extends String> c) {
        added += c.size();
        return super.addAll(c);
    }
}
BadCountingSet bad = new BadCountingSet();
bad.addAll(List.of("a", "b"));
System.out.println("inheritance: " + bad.added);`,
    mark: ['extends HashSet<String>', 'super.addAll(c)'],
    title: 'Subclassing breaks on internal self-calls',
    result: 'inheritance: 4',
    say: 'HashSet.addAll calls add for each element. Both addAll and add incremented added, so 2 items counted as 4.',
  },
  {
    name: 'composition',
    code: `class GoodCountingSet {
    private final Set<String> inner = new HashSet<>();
    int added = 0;
    public boolean add(String s) { added++; return inner.add(s); }
    public boolean addAll(Collection<? extends String> c) {
        added += c.size();
        return inner.addAll(c);
    }
    public int size() { return inner.size(); }
}
GoodCountingSet good = new GoodCountingSet();
good.addAll(List.of("a", "b"));
System.out.println("composition: " + good.added);`,
    mark: ['private final Set<String> inner'],
    title: 'Holding a Set isolates you from its internals',
    result: 'composition: 2',
    say: 'inner.addAll calls HashSet.add on inner, not on GoodCountingSet. Your counter increments once per item.',
  },
  {
    name: 'not a Set subtype',
    code: `class CountingSet {
    private final Set<String> inner = new HashSet<>();
    int added = 0;
    public boolean add(String s) { added++; return inner.add(s); }
}
Set<String> s = new CountingSet();`,
    mark: ['Set<String> s = new CountingSet();'],
    title: 'Composition does not make it a Set unless you implement Set',
    result: `Main.java:10: error: incompatible types: CountingSet cannot be converted to Set<String>
        Set<String> s = new CountingSet();
                        ^
1 error`,
    say: 'To pass CountingSet where a Set is expected, implement Set<String> and forward its methods to inner.',
  },
];
