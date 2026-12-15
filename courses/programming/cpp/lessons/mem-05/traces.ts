import { step, trace, value } from '../../../rust/memory.ts';

const caveat = 'One square is one byte. This is an illustration: the compiler may keep small values in the processor, and it often needs no memory for a reference.';
const cells = (type: string) => value('v', type, [1, 2, 3].map((n, i) => ({ name: String(i), bytes: 4, text: String(n) })));
const pointer = value('a', 'int*', [{ bytes: 8, to: { local: 'v' }, via: 'mut' }]);
const reference = value('a', 'const std::array<int, 3>&', [{ bytes: 8, to: { local: 'v' }, via: 'shared' }]);

export const traces = [
  trace('A C array', `#include <iostream>
void show(int a[]) {
    std::cout << sizeof(a);
}
int main() {
    int v[3]{1, 2, 3};
    std::cout << sizeof(v) << ' ';
    show(v);
}`, [
    step(6, { main: [cells('int[3]')] }, [], 'v is an array of three ints: 12 bytes.'),
    step(7, { main: [cells('int[3]')] }, [], 'In main, v is still an array, so sizeof(v) is 12.', '12'),
    step(2, { main: [cells('int[3]')], show: [pointer] }, [], 'The call show(v) turns v into a pointer to its first item. a is a pointer, not an array. The length 3 is gone.', '12'),
    step(3, { main: [cells('int[3]')], show: [pointer] }, [], 'sizeof(a) is the size of a pointer: 8 bytes.', '12 8'),
  ], caveat),
  trace('std::array', `#include <array>
#include <iostream>
void show(const std::array<int, 3>& a) {
    std::cout << sizeof(a);
}
int main() {
    std::array<int, 3> v{1, 2, 3};
    std::cout << sizeof(v) << ' ';
    show(v);
}`, [
    step(7, { main: [cells('std::array<int, 3>')] }, [], 'v is an array of three ints: 12 bytes.'),
    step(8, { main: [cells('std::array<int, 3>')] }, [], 'sizeof(v) is 12.', '12'),
    step(3, { main: [cells('std::array<int, 3>')], show: [reference] }, [], 'a is a reference to the whole array. The type still says 3 items.', '12'),
    step(4, { main: [cells('std::array<int, 3>')], show: [reference] }, [], 'sizeof(a) is 12 as well. Nothing was lost at the call.', '12 12'),
  ], caveat),
];
