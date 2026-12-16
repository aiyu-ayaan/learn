// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: "Threads on I/O",
    code: `import time
from concurrent.futures import ThreadPoolExecutor

def io_sync(n):
    time.sleep(0.1)
    return n

t0 = time.perf_counter()
with ThreadPoolExecutor(max_workers=4) as pool:
    list(pool.map(io_sync, range(4)))
print(f"Threads on I/O:   {time.perf_counter() - t0:.2f}s")`,
    result: "Threads on I/O:   0.10s",
    say: "Great when you have blocking I/O libraries (requests, sqlite3) and dozens of tasks.",
  },
  {
    name: "Asyncio on I/O",
    code: `import asyncio, time

async def io_async(n):
    await asyncio.sleep(0.1)
    return n

async def main():
    t0 = time.perf_counter()
    await asyncio.gather(*(io_async(i) for i in range(4)))
    print(f"Asyncio on I/O:   {time.perf_counter() - t0:.2f}s")

asyncio.run(main())`,
    result: "Asyncio on I/O:   0.10s",
    say: "Scales to thousands of concurrent waits in one thread when your libraries support async/await.",
  },
  {
    name: "Threads on CPU",
    code: `import time
from concurrent.futures import ThreadPoolExecutor

def cpu_work(n):
    return sum(i * i for i in range(1_000_000))

t0 = time.perf_counter()
with ThreadPoolExecutor(max_workers=4) as pool:
    list(pool.map(cpu_work, range(4)))
print(f"Threads on CPU:   {time.perf_counter() - t0:.2f}s")`,
    result: "Threads on CPU:   0.22s",
    say: "Under the GIL, threads take turns on one core and cannot speed up pure Python CPU work.",
  },
  {
    name: "Processes on CPU",
    code: `import time
from concurrent.futures import ProcessPoolExecutor

def cpu_work(n):
    return sum(i * i for i in range(1_000_000))

if __name__ == "__main__":
    t0 = time.perf_counter()
    with ProcessPoolExecutor(max_workers=4) as pool:
        list(pool.map(cpu_work, range(4)))
    print(f"Processes on CPU: {time.perf_counter() - t0:.2f}s")`,
    result: "Processes on CPU: 0.15s",
    say: "Separate processes bypass the GIL and run CPU-heavy Python across multiple cores.",
  },
];
