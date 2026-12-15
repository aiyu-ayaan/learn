// Results from real runs with rustc 1.100.1 (edition 2024).
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'RwLock',
    code: `use std::sync::RwLock;

let scores = RwLock::new(vec![10, 20]);
{
    let r1 = scores.read().unwrap();
    let r2 = scores.read().unwrap();
    println!("readers: {} and {}", r1.len(), r2.len());
}
{
    let mut w = scores.write().unwrap();
    w.push(30);
}
println!("after write: {:?}", *scores.read().unwrap());`,
    mark: ['scores.read()', 'scores.write()'],
    title: 'Many readers, or one writer',
    result: `readers: 2 and 2
after write: [10, 20, 30]`,
    say: 'r1 and r2 both hold read guards at the same time. Once both drop, write() acquires exclusive access to push 30.',
  },
  {
    name: 'Condvar',
    code: `use std::sync::{Arc, Condvar, Mutex};
use std::thread;

let pair = Arc::new((Mutex::new(false), Condvar::new()));
let pair2 = Arc::clone(&pair);

let worker = thread::spawn(move || {
    let (lock, cvar) = &*pair2;
    let mut ready = lock.lock().unwrap();
    *ready = true;
    cvar.notify_one();
});

let (lock, cvar) = &*pair;
let ready = cvar
    .wait_while(lock.lock().unwrap(), |ready| !*ready)
    .unwrap();
println!("ready = {}", *ready);
worker.join().unwrap();`,
    mark: ['cvar.notify_one()', 'wait_while'],
    title: 'Sleep until a condition becomes true',
    result: 'ready = true',
    say: 'wait_while releases the mutex while sleeping, re-locks on wakeup, and re-checks the closure to guard against spurious wakeups.',
  },
  {
    name: 'Barrier',
    code: `use std::sync::{Arc, Barrier};
use std::thread;

let barrier = Arc::new(Barrier::new(3));
let mut leaders = 0;

let handles: Vec<_> = (0..3)
    .map(|_| {
        let b = Arc::clone(&barrier);
        thread::spawn(move || b.wait().is_leader())
    })
    .collect();

for h in handles {
    if h.join().unwrap() { leaders += 1; }
}
println!("all 3 met; leaders = {leaders}");`,
    mark: ['Barrier::new(3)', 'b.wait().is_leader()'],
    title: 'Wait until all N threads arrive',
    result: 'all 3 met; leaders = 1',
    say: 'Each thread blocks at barrier.wait() until all 3 reach it. They are released together, and exactly one receives is_leader() == true.',
  },
  {
    name: 'OnceLock',
    code: `use std::sync::OnceLock;

static PORT: OnceLock<u16> = OnceLock::new();

println!("first set: {:?}", PORT.set(8080));
println!("second set: {:?}", PORT.set(9090));
println!("port = {:?}", PORT.get());`,
    mark: ['OnceLock::new()', 'PORT.set(8080)', 'PORT.set(9090)'],
    title: 'Initialise once from any thread',
    result: `first set: Ok(())
second set: Err(9090)
port = Some(8080)`,
    say: 'The thread-safe twin of OnceCell. The first set wins; any later set returns Err with the unused value, and reads need no lock guard.',
  },
  {
    name: 'LazyLock',
    code: `use std::sync::LazyLock;
use std::thread;

static TAGS: LazyLock<Vec<&str>> = LazyLock::new(|| {
    println!("building tags");
    vec!["rust", "threads"]
});

let h = thread::spawn(|| TAGS.len());
let n = h.join().unwrap();
println!("len = {n}, tags = {:?}", *TAGS);`,
    mark: ['LazyLock::new', '*TAGS'],
    title: 'Compute a static on first use',
    result: `building tags
len = 2, tags = ["rust", "threads"]`,
    say: 'The thread-safe twin of LazyCell. The closure runs once on whichever thread touches TAGS first; later reads reuse the stored Vec.',
  },
];
