// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: "Sequential I/O",
    code: `import time

def fetch(n):
    time.sleep(0.15)
    return f"page-{n}"

t0 = time.perf_counter()
res = [fetch(i) for i in range(4)]
print(f"Sequential: {time.perf_counter() - t0:.2f}s", res)`,
    result: "Sequential: 0.60s ['page-0', 'page-1', 'page-2', 'page-3']",
    say: "Each call waits 0.15s before the next one starts, so four calls take 0.60s.",
  },
  {
    name: "Threaded I/O",
    code: `import time
from concurrent.futures import ThreadPoolExecutor

def fetch(n):
    time.sleep(0.15)
    return f"page-{n}"

t0 = time.perf_counter()
with ThreadPoolExecutor(max_workers=4) as pool:
    res = list(pool.map(fetch, range(4)))
print(f"4 threads:  {time.perf_counter() - t0:.2f}s", res)`,
    result: "4 threads:  0.15s ['page-0', 'page-1', 'page-2', 'page-3']",
    say: "All four threads wait at the same time, so the total time drops to 0.15s.",
  },
  {
    name: "Sequential CPU",
    code: `import time

def burn_cpu(n):
    return sum(i * i for i in range(1_500_000))

t0 = time.perf_counter()
seq_cpu = [burn_cpu(i) for i in range(4)]
print(f"Sequential CPU: {time.perf_counter() - t0:.2f}s")`,
    result: "Sequential CPU: 0.46s",
    say: "Four pure Python loops run one after another in 0.46s on this machine.",
  },
  {
    name: "Threaded CPU",
    code: `import time
from concurrent.futures import ThreadPoolExecutor

def burn_cpu(n):
    return sum(i * i for i in range(1_500_000))

t0 = time.perf_counter()
with ThreadPoolExecutor(max_workers=4) as pool:
    par_cpu = list(pool.map(burn_cpu, range(4)))
print(f"Threaded CPU:   {time.perf_counter() - t0:.2f}s")`,
    result: "Threaded CPU:   0.68s",
    say: "Standard Python runs one thread's Python bytecode at a time, so threads do not speed up CPU work.",
  },
];
