// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'x + 1',
    code: 'import dis\n\ndef add_one(x):\n    return x + 1\n\ndis.dis(add_one)',
    result: `  4           RESUME                   0

  5           LOAD_FAST_BORROW         0 (x)
              LOAD_SMALL_INT           1
              BINARY_OP                0 (+)
              RETURN_VALUE`,
    say: 'Python pushes x and 1 onto the value stack, pops both to add them, and returns the top of the stack.',
  },
  {
    name: 'a + b * c',
    code: 'import dis\n\ndef mul_add(a, b, c):\n    return a + b * c\n\ndis.dis(mul_add)',
    result: `  8           RESUME                   0

  9           LOAD_FAST_BORROW_LOAD_FAST_BORROW 1 (a, b)
              LOAD_FAST_BORROW         2 (c)
              BINARY_OP                5 (*)
              BINARY_OP                0 (+)
              RETURN_VALUE`,
    say: 'Precedence is baked into instruction order: * runs on b and c first, then + adds a to that product.',
  },
  {
    name: 'if x > 0',
    code: 'import dis\n\ndef check_pos(x):\n    if x > 0:\n        return x\n    return 0\n\ndis.dis(check_pos)',
    result: ` 10           RESUME                   0

 11           LOAD_FAST_BORROW         0 (x)
              LOAD_SMALL_INT           0
              COMPARE_OP             148 (bool(>))
              POP_JUMP_IF_FALSE        3 (to L1)
              NOT_TAKEN

 12           LOAD_FAST_BORROW         0 (x)
              RETURN_VALUE

 13   L1:     LOAD_SMALL_INT           0
              RETURN_VALUE`,
    say: 'An if statement compiles to COMPARE_OP followed by POP_JUMP_IF_FALSE to jump past the then-branch.',
  },
  {
    name: 'Code object',
    code: 'def add(a, b):\n    return a + b\n\nprint(list(add.__code__.co_code))\nprint(add.__code__.co_varnames)',
    result: `[128, 0, 87, 1, 44, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 35, 0]
('a', 'b')`,
    say: 'The compiled bytes live in __code__.co_code alongside metadata tuples like co_varnames and co_consts.',
  },
];
