import { letters, step, trace, value } from '../../../rust/memory.ts';

const text = 'hello from the heap';
const owner = (extra = {}) => value('s', 'std::string', [
  { name: 'ptr', bytes: 8, to: { alloc: 'A' }, via: 'owner' },
  { name: 'size', bytes: 8, text: '19' },
  { name: 'cap', bytes: 8, text: '19' },
], extra);
const copy = value('v', 'std::string', [
  { name: 'ptr', bytes: 8, to: { alloc: 'B' }, via: 'owner' },
  { name: 'size', bytes: 8, text: '19' },
  { name: 'cap', bytes: 8, text: '19' },
], { copiedFrom: 's' });
const view = value('v', 'std::string_view', [
  { name: 'ptr', bytes: 8, to: { alloc: 'A', cell: 0 }, via: 'shared' },
  { name: 'len', bytes: 8, text: '19' },
]);
const caveat = 'One square is one byte. This is an illustration: a real std::string is 32 bytes in g++ 13 and keeps a final zero byte. Strings of 15 letters or fewer live inside the object, with no heap block.';
const H = 'H' + text.slice(1);

export const traces = [
  trace('A view', `std::string s = "hello from the heap";
std::string_view v = s;
s[0] = 'H';
std::cout << v[0];`, [
    step(1, { main: [owner()] }, [letters('A', text)], 'The 19 letters do not fit inside the string object, so they go on the heap. s owns them.'),
    step(2, { main: [owner(), view] }, [letters('A', text)], 'v holds a pointer and a length. It copies no letter, and it owns nothing.'),
    step(3, { main: [owner(), view] }, [letters('A', H)], 'The change lands in the letters of s.'),
    step(4, { main: [owner(), view] }, [letters('A', H)], 'v looks at the same letters, so it shows the H.', 'H'),
  ], caveat),
  trace('A copy', `std::string s = "hello from the heap";
std::string v = s;
s[0] = 'H';
std::cout << v[0];`, [
    step(1, { main: [owner()] }, [letters('A', text)], 'The 19 letters go on the heap. s owns them.'),
    step(2, { main: [owner(), copy] }, [letters('A', text), letters('B', text, 19, { copiedFrom: 'A' })], 'v is a std::string, so it copies all 19 letters into a new block.'),
    step(3, { main: [owner(), copy] }, [letters('A', H), letters('B', text)], 'The change lands in the letters of s only.'),
    step(4, { main: [owner(), copy] }, [letters('A', H), letters('B', text)], 'v has its own letters. It still shows the h.', 'h'),
  ], caveat),
];
