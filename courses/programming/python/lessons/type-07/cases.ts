// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: "timeit: list",
    code: "python3 -m timeit -s \"data = list(range(10_000))\" \"9999 in data\"",
    result: "5000 loops, best of 5: 52.9 usec per loop",
    say: "Scanning a list of 10,000 ints takes 52.9 microseconds per lookup because it checks items one by one."
  },
  {
    name: "timeit: set",
    code: "python3 -m timeit -s \"data = set(range(10_000))\" \"9999 in data\"",
    result: "10000000 loops, best of 5: 25.9 nsec per loop",
    say: "A set hashes 9999 directly to a slot, taking 25.9 nanoseconds — over 2,000 times faster."
  },
  {
    name: "cProfile",
    code: "python3 -m cProfile -s cumtime prof.py",
    result: "         45005 function calls in 0.013 seconds\n\n   Ordered by: cumulative time\n\n   ncalls  tottime  percall  cumtime  percall filename:lineno(function)\n        1    0.001    0.001    0.013    0.013 prof.py:4(load)\n     5000    0.002    0.000    0.012    0.000 prof.py:1(parse)\n     5000    0.004    0.000    0.009    0.000 {built-in method builtins.sum}\n    30000    0.005    0.000    0.005    0.000 prof.py:2(<genexpr>)",
    say: "cProfile shows load has cumtime 0.013s, almost all spent inside 5,000 calls to parse (0.012s)."
  },
  {
    name: "Missing setup",
    code: "python3 -m timeit \"9999 in data\"",
    result: "NameError: name 'data' is not defined",
    say: "timeit runs the snippet in its own empty namespace, so setup code must go in -s."
  },
];
