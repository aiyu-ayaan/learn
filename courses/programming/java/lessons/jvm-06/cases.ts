// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'forgotten listener',
    code: `Bus bus = new Bus();
for (int i = 0; i < 40; i++) {
    Screen screen = new Screen(); // 1 MB cache
    bus.register(() -> System.out.println(screen.cache.length));
}`,
    mark: ['bus.register'],
    title: 'The loop drops screen, but bus still holds the lambda',
    result: `java.lang.OutOfMemoryError: Java heap space
Dumping heap to heap.hprof ...
Heap dump file created [19255514 bytes in 0.013 secs]`,
    say: 'Each lambda captures screen. Even though screen leaves scope every iteration, bus keeps all 40 alive.',
  },
  {
    name: 'unregister',
    code: `Listener l = () -> System.out.println(screen.cache.length);
bus.register(l);
// ... when screen closes:
bus.unregister(l);`,
    mark: ['bus.unregister(l);'],
    title: 'Removing the listener breaks the reference chain',
    result: 'GC reclaims each Screen once its listener is unregistered.',
    say: 'Once bus drops the reference to l, nothing reachable points to screen anymore, so GC can collect it.',
  },
  {
    name: 'static cache',
    code: `static final Map<String, byte[]> CACHE = new HashMap<>();
void load(String id) {
    CACHE.put(id, new byte[1024 * 1024]);
}`,
    mark: ['static final Map'],
    title: 'An unbounded static map lives for the whole process',
    result: 'Heap grows until OutOfMemoryError.',
    say: 'Static fields are GC roots. Anything placed in an unbounded static map stays reachable forever.',
  },
];
