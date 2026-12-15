import { int as number, numbers, step, trace, value } from '../../../rust/memory.ts';

const int = (n: string, text?: number, extra = {}) => number(n, text, { type: 'int', ...extra });
const box = (n: number, extra = {}) => numbers('A', [n], 1, extra);
const ptr = (name: string, to: { alloc: string } | { local: string } | null, extra = {}) =>
  value(name, 'int*', [to ? { bytes: 8, to, via: 'mut' as const } : { bytes: 8, text: 'nullptr' }], extra);
const caveat = 'One square is one byte. This is an illustration: a freed block is not wiped, and the compiler may keep small values in the processor, so a real run need not look like this.';

export const traces = [
  trace('After delete', `int* p = new int{5};
int* q = p;
delete p;
std::cout << (q != nullptr);`, [
    step(1, { main: [ptr('p', { alloc: 'A' })] }, [box(5)], 'p points to an int on the heap.'),
    step(2, { main: [ptr('p', { alloc: 'A' }), ptr('q', { alloc: 'A' }, { copiedFrom: 'p' })] }, [box(5)], 'q is a copy of p. Two pointers hold one address.'),
    step(3, { main: [ptr('p', { alloc: 'A' }), ptr('q', { alloc: 'A' })] }, [box(5, { state: 'freed' })], 'delete p frees the int. p and q both still hold the address. Nothing marks them as bad.'),
    step(4, { main: [ptr('p', { alloc: 'A' }), ptr('q', { alloc: 'A' })] }, [box(5, { state: 'freed' })], 'q is not null, so this prints 1. Only reading the pointer is allowed. *q would be undefined.', '1'),
  ], caveat),
  trace('After the block', `int* p = nullptr;
{
    int x = 5;
    p = &x;
}
std::cout << (p != nullptr);`, [
    step(1, { main: [ptr('p', null)] }, [], 'p points to nothing.'),
    step(3, { main: [ptr('p', null), int('x', 5)] }, [], 'x lives in the block.'),
    step(4, { main: [ptr('p', { local: 'x' }), int('x', 5)] }, [], 'p points to x.'),
    step(5, { main: [ptr('p', { local: 'x' }), int('x', 5, { state: 'dropped' })] }, [], 'The block ends, and x ends with it. p still holds the address of a place that no longer has an object.'),
    step(6, { main: [ptr('p', { local: 'x' }), int('x', 5, { state: 'dropped' })] }, [], 'p is not null, so this prints 1. Using *p would be undefined.', '1'),
  ], caveat),
];
