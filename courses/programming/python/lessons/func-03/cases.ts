// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Local shadows global',
    code: 'tax = 0.2\ndef calc(price):\n    tax = 0.1\n    return price * tax\n\nprint(calc(100), tax)',
    result: '10.0 0.2',
    say: 'Local comes first. calc finds its own tax = 0.1, while the global tax stays 0.2.',
  },
  {
    name: 'Enclosing scope',
    code: 'def outer():\n    msg = "hi"\n    def inner():\n        return msg + "!"\n    return inner()\n\nprint(outer())',
    result: 'hi!',
    say: 'msg is not local to inner, so Python looks in the enclosing function outer and finds "hi".',
  },
  {
    name: 'Global scope',
    code: 'tax = 0.2\ndef calc(price):\n    return price * tax\n\nprint(calc(100))',
    result: '20.0',
    say: 'tax is not in calc or any enclosing function, so Python looks at the module (global) scope.',
  },
  {
    name: 'Built-in scope',
    code: 'def shadow():\n    len = 5\n    return len\n\nprint(shadow(), len([1, 2, 3]))',
    result: '5 3',
    say: 'Inside shadow, local len hides the built-in len. Outside, Python still finds the built-in len.',
  },
  {
    name: 'global statement',
    code: 'count = 0\ndef inc():\n    global count\n    count += 1\n\ninc()\nprint(count)',
    result: '1',
    say: 'global count tells Python that assigning to count inside inc should rebind the module variable.',
  },
  {
    name: 'nonlocal statement',
    code: 'def make_counter():\n    n = 0\n    def step():\n        nonlocal n\n        n += 1\n        return n\n    return step\n\nc = make_counter()\nprint(c(), c())',
    result: '1 2',
    say: 'nonlocal n tells Python that assigning to n inside step should rebind n in make_counter.',
  },
];
