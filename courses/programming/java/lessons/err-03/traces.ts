// Results from real runs with javac 21.0.13.1.
import { step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const boxA = object('A', ['name: A'], 1);
const boxB = object('B', ['name: B'], 1);
const primary = object('E1', ['work failed'], 1);
const suppressed = object('E2', ['close B failed'], 1);
const caveat = 'One square is one byte. This is an illustration: Box objects and exceptions are simplified, and line numbers match the snippet.';

export const traces = [
  trace('Suppressed exception', `static class Box implements AutoCloseable {
    final String name;
    final boolean failClose;
    Box(String name, boolean failClose) {
        this.name = name;
        this.failClose = failClose;
    }
    public void close() {
        System.out.println("close " + name);
        if (failClose) throw new IllegalStateException("close " + name + " failed");
    }
}
public static void main(String[] args) {
    try (Box a = new Box("A", false); Box b = new Box("B", true)) {
        System.out.println("work");
        throw new IllegalArgumentException("work failed");
    } catch (Exception e) {
        System.out.println("caught: " + e.getMessage());
        for (Throwable s : e.getSuppressed()) {
            System.out.println("suppressed: " + s.getMessage());
        }
    }
}`, [
    step(14, { main: [name('a', 'A'), name('b', 'B')] }, [boxA, boxB], 'try opens a first, then b.'),
    step(15, { main: [name('a', 'A'), name('b', 'B')] }, [boxA, boxB], 'The try body runs and prints work.', 'work'),
    step(16, { main: [name('a', 'A'), name('b', 'B')] }, [boxA, boxB, primary], 'The body throws IllegalArgumentException("work failed").'),
    step(9, { main: [name('a', 'A'), name('b', 'B')], 'b.close': [] }, [boxA, boxB, primary], 'Before leaving try, Java closes b first (reverse order).', 'work\nclose B'),
    step(10, { main: [name('a', 'A'), name('b', 'B')], 'b.close': [] }, [boxA, boxB, primary, suppressed], 'b.close() throws, so Java attaches it to E1 as a suppressed exception.'),
    step(9, { main: [name('a', 'A'), name('b', 'B')], 'a.close': [] }, [boxA, boxB, primary, suppressed], 'Java still closes a. Both resources are closed.', 'work\nclose B\nclose A'),
    step(18, { main: [name('e', 'E1')] }, [boxA, boxB, primary, suppressed], 'catch receives the primary exception E1 and prints its message.', 'work\nclose B\nclose A\ncaught: work failed'),
    step(20, { main: [name('e', 'E1')] }, [boxA, boxB, primary, suppressed], 'e.getSuppressed() returns the failure from b.close().', 'work\nclose B\nclose A\ncaught: work failed\nsuppressed: close B failed'),
  ], caveat),
  trace('Normal close', `static class Box implements AutoCloseable {
    final String name;
    Box(String name) { this.name = name; }
    public void close() { System.out.println("close " + name); }
}
public static void main(String[] args) {
    try (Box a = new Box("A"); Box b = new Box("B")) {
        System.out.println("work");
    }
}`, [
    step(7, { main: [name('a', 'A'), name('b', 'B')] }, [boxA, boxB], 'try opens a first, then b.'),
    step(8, { main: [name('a', 'A'), name('b', 'B')] }, [boxA, boxB], 'The try body prints work.', 'work'),
    step(4, { main: [name('a', 'A'), name('b', 'B')], 'b.close': [] }, [boxA, boxB], 'At the closing brace, Java closes b first.', 'work\nclose B'),
    step(4, { main: [name('a', 'A'), name('b', 'B')], 'a.close': [] }, [boxA, boxB], 'Then Java closes a, in reverse order of opening.', 'work\nclose B\nclose A'),
  ], caveat),
];
