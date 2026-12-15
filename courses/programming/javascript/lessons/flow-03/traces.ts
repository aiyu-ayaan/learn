import { gone, step, trace, value } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const caveat = 'This is a simplified illustration. An array has a header that is not drawn, and an engine does not store the keys of an array as texts.';
const A = object('A', ["'a'", "'b'"], 2);
const list = name('list', 'A');
const str = (n: string, text: string) => value(n, '', [{ bytes: 8, text }]);

export const traces = [
  trace('for...of', `const list = ['a', 'b'];
for (const x of list) {
  console.log(x);
}`, [
    step(1, { main: [list] }, [A], 'The array is made. list holds a reference to it.'),
    step(2, { main: [list, str('x', "'a'")] }, [A], 'The first value, a, goes into x.'),
    step(3, { main: [list, str('x', "'a'")] }, [A], 'The body prints x.', 'a'),
    step(2, { main: [list, str('x', "'b'")] }, [A], 'The next value, b, goes into a new x.', 'a'),
    step(3, { main: [list, str('x', "'b'")] }, [A], 'The body prints x.', 'a\nb'),
    step(2, { main: [list, gone(str('x', "'b'"))] }, [A], 'No value is left. The loop ends and x is gone.', 'a\nb'),
  ], caveat),
  trace('for...in', `const list = ['a', 'b'];
for (const k in list) {
  console.log(k, list[k]);
}`, [
    step(1, { main: [list] }, [A], 'The array is made. list holds a reference to it.'),
    step(2, { main: [list, str('k', "'0'")] }, [A], 'The first key goes into k. It is the text 0, not the number 0.'),
    step(3, { main: [list, str('k', "'0'")] }, [A], 'list[k] looks the key up: the value a.', '0 a'),
    step(2, { main: [list, str('k', "'1'")] }, [A], 'The next key, the text 1, goes into a new k.', '0 a'),
    step(3, { main: [list, str('k', "'1'")] }, [A], 'list[k] gives b.', '0 a\n1 b'),
    step(2, { main: [list, gone(str('k', "'1'"))] }, [A], 'No key is left. The loop ends and k is gone.', '0 a\n1 b'),
  ], caveat),
];
