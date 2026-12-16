// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: "TaskGroup success",
    code: `import asyncio

async def job(name, delay):
    await asyncio.sleep(delay)
    return f"{name}-ok"

async def main():
    async with asyncio.TaskGroup() as tg:
        t1 = tg.create_task(job("a", 0.05))
        t2 = tg.create_task(job("b", 0.05))
    print("TaskGroup results:", t1.result(), t2.result())

asyncio.run(main())`,
    result: "TaskGroup results: a-ok b-ok",
    say: "Leaving the async with block waits for every task in the group to finish.",
  },
  {
    name: "Timeout cancels task",
    code: `import asyncio

async def slow_job():
    try:
        await asyncio.sleep(1.0)
        return "finished"
    except asyncio.CancelledError:
        print("slow_job cancelled")
        raise

async def main():
    try:
        async with asyncio.timeout(0.05):
            await slow_job()
    except TimeoutError:
        print("Timed out after 0.05s")

asyncio.run(main())`,
    result: `slow_job cancelled
Timed out after 0.05s`,
    say: "asyncio.timeout cancels the inner task with CancelledError and turns it into TimeoutError outside.",
  },
  {
    name: "Failure cancels siblings",
    code: `import asyncio

async def fail():
    await asyncio.sleep(0.02)
    raise ValueError("bad record")

async def sibling():
    try:
        await asyncio.sleep(1.0)
    except asyncio.CancelledError:
        print("sibling cancelled")
        raise

async def main():
    async with asyncio.TaskGroup() as tg:
        tg.create_task(fail())
        tg.create_task(sibling())

asyncio.run(main())`,
    result: `sibling cancelled
  + Exception Group Traceback (most recent call last):
  ...
  | ExceptionGroup: unhandled errors in a TaskGroup (1 sub-exception)
  +-+---------------- 1 ----------------
    | ValueError: bad record`,
    say: "When one task in a TaskGroup fails, the group cancels all sibling tasks and raises an ExceptionGroup.",
  },
];
