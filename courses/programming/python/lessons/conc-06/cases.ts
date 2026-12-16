// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: "Calling without await",
    code: `import asyncio

async def fetch(name, delay):
    await asyncio.sleep(delay)
    return f"{name}:done"

coro = fetch("a", 0.1)
print("Without await:", type(coro))
coro.close()`,
    result: "Without await: <class 'coroutine'>",
    say: "Calling an async def function returns a coroutine object without running its body.",
  },
  {
    name: "Sequential awaits",
    code: `import asyncio, time

async def fetch(name, delay):
    await asyncio.sleep(delay)
    return f"{name}:done"

async def main():
    t0 = time.perf_counter()
    a = await fetch("a", 0.1)
    b = await fetch("b", 0.1)
    print(f"Sequential awaits: {time.perf_counter() - t0:.2f}s", [a, b])

asyncio.run(main())`,
    result: "Sequential awaits: 0.20s ['a:done', 'b:done']",
    say: "Two separate await lines run one after the other, so 0.1s + 0.1s = 0.20s.",
  },
  {
    name: "Concurrent gather",
    code: `import asyncio, time

async def fetch(name, delay):
    await asyncio.sleep(delay)
    return f"{name}:done"

async def main():
    t0 = time.perf_counter()
    res = await asyncio.gather(
        fetch("a", 0.1),
        fetch("b", 0.1),
        fetch("c", 0.1),
    )
    print(f"asyncio.gather:    {time.perf_counter() - t0:.2f}s", res)

asyncio.run(main())`,
    result: "asyncio.gather:    0.10s ['a:done', 'b:done', 'c:done']",
    say: "asyncio.gather schedules all three coroutines on the event loop at once, so they finish in 0.10s.",
  },
];
