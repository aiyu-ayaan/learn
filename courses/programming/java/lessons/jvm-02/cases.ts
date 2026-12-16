// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'add(a, b)',
    code: `static int add(int a, int b) {
    return a + b;
}`,
    mark: ['iload_0', 'iadd'],
    title: 'Two loads, one add, one return',
    result: `0: iload_0
1: iload_1
2: iadd
3: ireturn`,
    say: 'iload_0 and iload_1 push a and b onto the operand stack. iadd pops both, adds them, and pushes the sum.',
  },
  {
    name: 'local slot',
    code: `static int calc(int x) {
    int y = x * 2;
    return y + 1;
}`,
    mark: ['istore_1', 'iload_1'],
    title: 'Store into a local slot, then load it back',
    result: `0: iload_0
1: iconst_2
2: imul
3: istore_1
4: iload_1
5: iconst_1
6: iadd
7: ireturn`,
    say: 'Local 0 is x, local 1 is y. istore_1 pops the product from the stack into slot 1; iload_1 pushes it back.',
  },
  {
    name: 'i = i++',
    code: `static int post() {
    int i = 0;
    i = i++;
    return i;
}`,
    mark: ['iload_0', 'iinc', 'istore_0'],
    title: 'Why i = i++ leaves i at 0',
    result: `0: iconst_0
1: istore_0
2: iload_0
3: iinc          0, 1
6: istore_0
7: iload_0
8: ireturn`,
    say: 'iload_0 pushes 0 onto the stack before iinc changes slot 0 to 1. Then istore_0 pops the old 0 back over slot 0.',
  },
  {
    name: 'i = ++i',
    code: `static int pre() {
    int i = 0;
    i = ++i;
    return i;
}`,
    mark: ['iinc', 'iload_0'],
    title: 'Why i = ++i gives 1',
    result: `0: iconst_0
1: istore_0
2: iinc          0, 1
5: iload_0
6: istore_0
7: iload_0
8: ireturn`,
    say: 'Here iinc runs first, so iload_0 pushes 1 onto the stack, and istore_0 writes 1 back.',
  },
];
