// Results from real runs with javac 21.0.13.1.
import { step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const caveat = 'One square is one unit. This is an illustration: the unmodifiable wrapper holds a reference to raw, while List.copyOf allocates its own backing array.';

export const traces = [
  trace('unmodifiableList view', `var raw = new java.util.ArrayList<>(java.util.List.of("a", "b"));
var view = java.util.Collections.unmodifiableList(raw);
raw.add("c");
System.out.println(view);`, [
    step(1, { main: [name('raw', 'R')] }, [object('R', ['"a"', '"b"'])], 'raw points to a mutable ArrayList with two elements.'),
    step(2, { main: [name('raw', 'R'), name('view', 'V')] }, [object('R', ['"a"', '"b"']), object('V', ['-> R'])], 'unmodifiableList wraps raw without copying its elements.'),
    step(3, { main: [name('raw', 'R'), name('view', 'V')] }, [object('R', ['"a"', '"b"', '"c"']), object('V', ['-> R'])], 'Adding "c" through raw mutates the same list that view reads.'),
    step(4, { main: [name('raw', 'R'), name('view', 'V')] }, [object('R', ['"a"', '"b"', '"c"']), object('V', ['-> R'])], 'view reflects the change and prints three elements.', '[a, b, c]'),
  ], caveat),
  trace('List.copyOf', `var raw = new java.util.ArrayList<>(java.util.List.of("a", "b"));
var copy = java.util.List.copyOf(raw);
raw.add("c");
System.out.println(copy);`, [
    step(1, { main: [name('raw', 'R')] }, [object('R', ['"a"', '"b"'])], 'raw points to a mutable ArrayList with two elements.'),
    step(2, { main: [name('raw', 'R'), name('copy', 'C')] }, [object('R', ['"a"', '"b"']), object('C', ['"a"', '"b"'])], 'List.copyOf copies the references into a separate immutable list.'),
    step(3, { main: [name('raw', 'R'), name('copy', 'C')] }, [object('R', ['"a"', '"b"', '"c"']), object('C', ['"a"', '"b"'])], 'Adding "c" to raw only changes raw; copy is untouched.'),
    step(4, { main: [name('raw', 'R'), name('copy', 'C')] }, [object('R', ['"a"', '"b"', '"c"']), object('C', ['"a"', '"b"'])], 'copy still holds only the two original elements.', '[a, b]'),
  ], caveat),
];
