import { numbers, step, trace, value } from '../../../rust/memory.ts';

const box = (id: string, n: number, extra = {}) => numbers(id, [n], 1, extra);
const raw = (to?: string) => value('p', 'int*', [to ? { bytes: 8, to: { alloc: to }, via: 'mut' } : { bytes: 8, text: 'nullptr' }]);
const unique = (extra = {}) => value('p', 'std::unique_ptr<int>', [{ bytes: 8, to: { alloc: 'A' }, via: 'owner' }], extra);
const caveat = 'One square is one byte. This is an illustration: the heap also keeps records of its own, and a freed block is not wiped. The compiler may keep small values in the processor.';

export const traces = [
  trace('new and delete', `int* p = new int{5};
*p = 6;
std::cout << *p;
delete p;`, [
    step(1, { main: [raw('A')] }, [box('A', 5)], 'new finds room for one int on the heap and stores 5 there. p keeps its address.'),
    step(2, { main: [raw('A')] }, [box('A', 6)], '*p follows the address, and the heap int becomes 6.'),
    step(3, { main: [raw('A')] }, [box('A', 6)], 'Printing *p shows the heap value.', '6'),
    step(4, { main: [raw('A')] }, [box('A', 6, { state: 'freed' })], 'delete gives the memory back. p still holds the old address, but nothing lives there now.', '6'),
  ], caveat),
  trace('No delete', `int* p = new int{5};
std::cout << *p;
p = nullptr;`, [
    step(1, { main: [raw('A')] }, [box('A', 5)], 'new puts an int on the heap. p is the only record of where it is.'),
    step(2, { main: [raw('A')] }, [box('A', 5)], 'Printing *p shows the heap value.', '5'),
    step(3, { main: [raw()] }, [box('A', 5)], 'p is overwritten. Nobody knows the address now, and nobody can delete the int. It is a leak.', '5'),
  ], caveat),
  trace('make_unique', `#include <iostream>
#include <memory>
int main() {
    auto p = std::make_unique<int>(5);
    *p = 6;
    std::cout << *p;
}`, [
    step(4, { main: [unique()] }, [box('A', 5)], 'make_unique puts an int on the heap. p owns it.'),
    step(5, { main: [unique()] }, [box('A', 6)], '*p follows the address, as with a raw pointer.'),
    step(6, { main: [unique()] }, [box('A', 6)], 'Printing *p shows the heap value.', '6'),
    step(7, { main: [unique({ state: 'dropped' })] }, [box('A', 6, { state: 'freed' })], 'p goes out of scope. Its destructor deletes the int. No delete was written.', '6'),
  ], caveat),
];
