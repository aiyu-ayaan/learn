// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: "Interleaved log",
    code: `import threading, time

log = []
def worker(name):
    for i in range(3):
        time.sleep(0.01)
        log.append(f"{name}-{i}")

t1 = threading.Thread(target=worker, args=("A",))
t2 = threading.Thread(target=worker, args=("B",))
t1.start()
t2.start()
t1.join()
t2.join()
print(log)`,
    result: "['A-0', 'B-0', 'A-1', 'B-1', 'A-2', 'B-2']",
    say: "Both threads share the same log list and take turns appending to it. Exact order can vary between runs.",
  },
  {
    name: "Lost update",
    code: `import threading, time

balance = 100

def withdraw(amount):
    global balance
    current = balance
    time.sleep(0.001)
    balance = current - amount

t1 = threading.Thread(target=withdraw, args=(60,))
t2 = threading.Thread(target=withdraw, args=(60,))
t1.start()
t2.start()
t1.join()
t2.join()
print("Balance after two 60 withdrawals:", balance)`,
    result: "Balance after two 60 withdrawals: 40",
    say: "Both threads read 100 before either wrote back, so one withdrawal overwrote the other.",
  },
  {
    name: "Pool results",
    code: `from concurrent.futures import ThreadPoolExecutor

def square(x):
    return x * x

with ThreadPoolExecutor(max_workers=2) as pool:
    futs = [pool.submit(square, n) for n in [2, 3, 4]]
    print([f.result() for f in futs])`,
    result: "[4, 9, 16]",
    say: "ThreadPoolExecutor reuses worker threads and gives each submitted call a Future.",
  },
];
