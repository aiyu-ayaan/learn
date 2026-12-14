import { step, trace, value } from '../../../rust/memory.ts';

const x = (text: string) => value('x', 'int', [{ bytes: 8, text }]);
const later = (id: string, text: string) => value(id, 'deferred', [{ bytes: 8, text }], { name: id });
const caveat = 'This is an illustration. The waiting calls are drawn as values in the frame of the function. Go stores them in its own way.';

export const traces = [
  trace('Order and arguments', `x := 1
defer fmt.Println("first", x)
x = 2
defer fmt.Println("second", x)
x = 3
fmt.Println("body", x)`, [
    step(1, { main: [x('1')] }, [], 'x is 1.'),
    step(2, { main: [x('1'), later('first', '1')] }, [], 'defer puts the call aside. Its arguments are calculated now, so it keeps the 1.'),
    step(3, { main: [x('2'), later('first', '1')] }, [], 'x changes. The call that waits does not.'),
    step(4, { main: [x('2'), later('first', '1'), later('second', '2')] }, [], 'A second call is put on top of the first one.'),
    step(5, { main: [x('3'), later('first', '1'), later('second', '2')] }, [], 'x changes again.'),
    step(6, { main: [x('3'), later('first', '1'), later('second', '2')] }, [], 'The body prints at once.', 'body 3'),
    step(4, { main: [x('3'), later('first', '1')] }, [], 'The function ends. The call that was put aside last runs first.', 'body 3\nsecond 2'),
    step(2, { main: [x('3')] }, [], 'Then the first one, with the 1 that it kept.', 'body 3\nsecond 2\nfirst 1'),
  ], caveat),
];
