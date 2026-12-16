// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: "Inspect the GIL",
    code: `import sys

print("Python:", sys.version.split()[0])
print("GIL enabled:", sys._is_gil_enabled())
print("Switch interval:", sys.getswitchinterval())`,
    result: `Python: 3.14.6
GIL enabled: True
Switch interval: 0.005`,
    say: "Standard Python 3.14.6 runs with the GIL enabled and asks threads to yield every 5 milliseconds.",
  },
  {
    name: "Bytecode of +=",
    code: `import dis

count = 0
def inc():
    global count
    count += 1

dis.dis(inc)`,
    result: `  8           RESUME                   0

 10           LOAD_GLOBAL              0 (count)
              LOAD_SMALL_INT           1
              BINARY_OP               13 (+=)
              STORE_GLOBAL             0 (count)
              LOAD_CONST               1 (None)
              RETURN_VALUE`,
    say: "One line of Python compiles to several bytecode instructions: load, add, and store.",
  },
  {
    name: "Race across a call",
    code: `import sys, threading

sys.setswitchinterval(1e-6)
count = 0

def step(x):
    return x + 1

def inc():
    global count
    for _ in range(50_000):
        count = step(count)

ts = [threading.Thread(target=inc) for _ in range(4)]
for t in ts: t.start()
for t in ts: t.join()
print("Expected:", 200_000, "Got:", count)`,
    result: "Expected: 200000 Got: 113832",
    say: "The GIL can switch threads at the function call, so one thread overwrites another's update. Exact count varies per run.",
  },
];
