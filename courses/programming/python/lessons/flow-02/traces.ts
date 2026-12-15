import { step, trace, value } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const caveat = 'This is a simplified illustration. The loop keeps a hidden iterator that is not drawn. Numbers and short texts are drawn inside their name, but in Python they are objects too, and a list stores references to them.';
const show = (id: string, text: string | number) => value(id, '', [{ bytes: 8, text: String(text) }]);

export const traces = [
  trace('for over a list', `nums = [3, 5]
total = 0
for n in nums:
    total += n
print(total)`, [
    step(1, { main: [name('nums', 'A')] }, [object('A', [3, 5], 2)], 'A list is made. nums refers to it.'),
    step(2, { main: [name('nums', 'A'), show('total', 0)] }, [object('A', [3, 5], 2)], 'total starts at 0.'),
    step(3, { main: [name('nums', 'A'), show('total', 0), show('n', 3)] }, [object('A', [3, 5], 2)], 'The loop takes the first item and gives it the name n.'),
    step(4, { main: [name('nums', 'A'), show('total', 3), show('n', 3)] }, [object('A', [3, 5], 2)], 'The block adds n to total.'),
    step(3, { main: [name('nums', 'A'), show('total', 3), show('n', 5)] }, [object('A', [3, 5], 2)], 'The loop goes back, takes the next item, and ties n to it.'),
    step(4, { main: [name('nums', 'A'), show('total', 8), show('n', 5)] }, [object('A', [3, 5], 2)], 'The block runs again with the new n.'),
    step(5, { main: [name('nums', 'A'), show('total', 8), show('n', 5)] }, [object('A', [3, 5], 2)], 'No item is left, so the loop ends. n keeps its last value.', '8'),
  ], caveat),
  trace('enumerate', `names = ['ada', 'bob']
for i, who in enumerate(names):
    print(i, who)`, [
    step(1, { main: [name('names', 'A')] }, [object('A', ['ada', 'bob'], 3)], 'A list of two names is made.'),
    step(2, { main: [name('names', 'A'), show('i', 0), show('who', 'ada')] }, [object('A', ['ada', 'bob'], 3)], 'enumerate gives pairs. The first is (0, \'ada\'), and the two names i and who take its two parts.'),
    step(3, { main: [name('names', 'A'), show('i', 0), show('who', 'ada')] }, [object('A', ['ada', 'bob'], 3)], 'print shows the pair.', '0 ada'),
    step(2, { main: [name('names', 'A'), show('i', 1), show('who', 'bob')] }, [object('A', ['ada', 'bob'], 3)], 'The next pair is (1, \'bob\').'),
    step(3, { main: [name('names', 'A'), show('i', 1), show('who', 'bob')] }, [object('A', ['ada', 'bob'], 3)], 'print shows the second pair. Then the pairs run out.', '0 ada\n1 bob'),
  ], caveat),
];
