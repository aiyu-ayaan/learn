// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: "Lock around read-write",
    code: `import threading, time

balance = 100
lock = threading.Lock()

def safe_withdraw(amount):
    global balance
    with lock:
        current = balance
        time.sleep(0.001)
        balance = current - amount

t1 = threading.Thread(target=safe_withdraw, args=(60,))
t2 = threading.Thread(target=safe_withdraw, args=(60,))
t1.start(); t2.start()
t1.join(); t2.join()
print("Safe balance:", balance)`,
    result: "Safe balance: -20",
    say: "Only one thread can enter the with lock block at a time, so the second thread waits and reads 40.",
  },
  {
    name: "Queue hand-over",
    code: `import threading, queue

q = queue.Queue()
results = []

def producer():
    for item in ["a", "b", "c"]:
        q.put(item)
    q.put(None)

def consumer():
    while True:
        item = q.get()
        if item is None:
            q.task_done()
            break
        results.append(item.upper())
        q.task_done()

p = threading.Thread(target=producer)
c = threading.Thread(target=consumer)
p.start(); c.start()
p.join(); c.join()
print("Queue results:", results)`,
    result: "Queue results: ['A', 'B', 'C']",
    say: "queue.Queue handles its own locking and blocks get() until an item arrives.",
  },
  {
    name: "Bounded queue",
    code: `import queue

q = queue.Queue(maxsize=2)
q.put_nowait("a")
q.put_nowait("b")
try:
    q.put_nowait("c")
except queue.Full:
    print("queue.Full raised")`,
    result: "queue.Full raised",
    say: "A bounded queue caps memory use by rejecting or blocking puts when full.",
  },
  {
    name: "Reentrant RLock",
    code: `import threading

rlock = threading.RLock()
with rlock:
    with rlock:
        print("RLock acquired twice by same thread")`,
    result: "RLock acquired twice by same thread",
    say: "RLock lets the thread that already holds it enter again, as long as it exits the same number of times.",
  },
];
