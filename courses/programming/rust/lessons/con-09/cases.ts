// Results from real runs with rustc 1.100.1, and rustc 1.102.0-nightly (2026-11-29) with miri 0.1.0.
// Paths are shortened to src/main.rs. Outputs of racy runs differ on every execution.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Race condition (safe)',
    code: `use std::sync::Mutex;
use std::thread;

fn main() {
    let count = Mutex::new(0_u32);
    thread::scope(|s| {
        for _ in 0..2 {
            s.spawn(|| {
                for _ in 0..200 {
                    let current = *count.lock().unwrap();
                    thread::yield_now();
                    *count.lock().unwrap() = current + 1;
                }
            });
        }
    });
    println!("{}", *count.lock().unwrap());
}`,
    mark: ['*count.lock().unwrap()', 'thread::yield_now();'],
    title: 'Safe Rust, lost updates',
    result: '241\n250\n225',
    say: 'Three runs, three different answers below 400. Every access holds the mutex, so there is no data race, yet splitting read and write across two locks creates a race condition.',
  },
  {
    name: 'Miri on race condition',
    code: `// cargo +nightly miri run (same safe Mutex program)`,
    mark: ['cargo +nightly miri run'],
    title: 'Wrong answer, zero UB',
    result: '272',
    say: 'Miri ran the split-lock program and reported no error. A race condition is a logic bug, not undefined behaviour, so Miri accepts it even though 272 is not 400.',
  },
  {
    name: 'Fixed (one lock)',
    code: `for _ in 0..200 {
    *count.lock().unwrap() += 1;
}`,
    mark: ['*count.lock().unwrap() += 1;'],
    title: 'Read and write under one guard',
    result: '400',
    say: 'Holding the mutex guard across the read, the addition and the write closes the gap. No other thread can step in between them, so every run prints 400.',
  },
  {
    name: 'Data race (unsafe)',
    code: `// Section 17 explains unsafe. Here it bypasses the borrow checker.
use std::thread;

#[derive(Clone, Copy)]
struct SharedPtr(*mut u32);
unsafe impl Send for SharedPtr {}

fn main() {
    let mut count = 0_u32;
    let ptr = SharedPtr(&raw mut count);
    thread::scope(|s| {
        for _ in 0..2 {
            s.spawn(move || {
                for _ in 0..5_000 {
                    let p = ptr;
                    unsafe { *p.0 += 1; }
                }
            });
        }
    });
    println!("{count}");
}`,
    mark: ['unsafe { *p.0 += 1; }'],
    title: 'Undefined behaviour, unreliable output',
    result: '9403\n6979\n6757',
    say: 'Two threads read and write count through a raw pointer with no lock or atomic. That is a data race and undefined behaviour. This output is not reliable, and it proves nothing.',
  },
  {
    name: 'Miri on data race',
    code: `// cargo +nightly miri run (on the unsafe data-race program)`,
    mark: ['cargo +nightly miri run'],
    title: 'Miri catches the data race',
    result: `error: Undefined Behavior: Data race detected between (1) non-atomic write on thread \`unnamed-2\` and (2) non-atomic read on thread \`unnamed-1\` at alloc222
  --> src/main.rs:15:30
   |
15 |                     unsafe { *p.0 += 1; }
   |                              ^^^^^^^^^ (2) just happened here
   |
help: and (1) occurred earlier here
  --> src/main.rs:15:30
   |
15 |                     unsafe { *p.0 += 1; }
   |                              ^^^^^^^^^`,
    say: 'Miri tracks every memory access across threads and flags the unsynchronised write and read as Undefined Behavior. The alloc number can differ per run.',
  },
];
