// Results from real runs with javac 21.0.13.1.
import { step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const caveat = 'One square is one unit. This is an illustration: modCount and cursor live inside the ArrayList and Iterator objects on the heap.';

export const traces = [
  trace('Iterator.remove', `var list = new java.util.ArrayList<>(java.util.List.of("a", "b", "c"));
var it = list.iterator();
while (it.hasNext()) {
    if (it.next().equals("a")) it.remove();
}
System.out.println(list);`, [
    step(1, { main: [name('list', 'L')] }, [object('L', ['"a"', '"b"', '"c"', 'mod=3'])], 'list starts with 3 items and modCount = 3.'),
    step(2, { main: [name('list', 'L'), name('it', 'I')] }, [object('L', ['"a"', '"b"', '"c"', 'mod=3']), object('I', ['cursor=0', 'exp=3'])], 'The iterator copies modCount (3) into expectedModCount.'),
    step(3, { main: [name('list', 'L'), name('it', 'I')] }, [object('L', ['"a"', '"b"', '"c"', 'mod=3']), object('I', ['cursor=0', 'exp=3'])], 'hasNext() is true because cursor 0 < size 3.'),
    step(4, { main: [name('list', 'L'), name('it', 'I')] }, [object('L', ['"b"', '"c"', 'mod=4']), object('I', ['cursor=0', 'exp=4'])], 'it.remove() deletes "a", increments modCount to 4, and updates expectedModCount to 4.'),
    step(3, { main: [name('list', 'L'), name('it', 'I')] }, [object('L', ['"b"', '"c"', 'mod=4']), object('I', ['cursor=1', 'exp=4'])], 'Next iteration: expectedModCount (4) matches modCount (4).'),
    step(6, { main: [name('list', 'L'), name('it', 'I')] }, [object('L', ['"b"', '"c"', 'mod=4']), object('I', ['cursor=2', 'exp=4'])], 'The loop finishes cleanly and prints the remaining elements.', '[b, c]'),
  ], caveat),
  trace('removeIf', `var list = new java.util.ArrayList<>(java.util.List.of("a", "b", "c"));
list.removeIf(s -> s.equals("a"));
System.out.println(list);`, [
    step(1, { main: [name('list', 'L')] }, [object('L', ['"a"', '"b"', '"c"', 'mod=3'])], 'list starts with 3 items and modCount = 3.'),
    step(2, { main: [name('list', 'L')] }, [object('L', ['"b"', '"c"', 'mod=4'])], 'removeIf scans the backing array once, compacts survivors, and updates modCount once.'),
    step(3, { main: [name('list', 'L')] }, [object('L', ['"b"', '"c"', 'mod=4'])], 'Printing shows the compacted list.', '[b, c]'),
  ], caveat),
];
