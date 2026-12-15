// Results from real runs with rustc 1.100.1 (edition 2024) and tokio 1.54.2 on Linux.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'tokio::spawn',
    title: 'Independent task + JoinHandle',
    code: `let handle = tokio::spawn(async {\n    sleep(Duration::from_millis(30)).await;\n    21 * 2\n});\nlet res = handle.await;\nprintln!("handle.await -> {res:?}");`,
    mark: ['tokio::spawn', 'handle.await'],
    result: `handle.await -> Ok(42)`,
    say: 'tokio::spawn submits a future to the runtime immediately and returns a JoinHandle<T>. Awaiting the handle yields Result<T, JoinError>.',
  },
  {
    name: '10,000 tasks',
    title: 'Lightweight user-space tasks (41 ms)',
    code: `let mut handles = Vec::with_capacity(10_000);\nfor i in 0..10_000usize {\n    handles.push(tokio::spawn(async move {\n        sleep(Duration::from_millis(20)).await;\n        i\n    }));\n}\nlet mut sum = 0usize;\nfor h in handles { sum += h.await.unwrap(); }`,
    mark: ['0..10_000usize'],
    result: `10,000 tasks finished in 41 ms, sum = 49995000`,
    say: 'Each task is a small heap-allocated state machine rather than an OS thread stack, so Tokio ran 10,000 concurrent 20 ms waits in 41 ms.',
  },
  {
    name: 'current vs multi',
    title: 'Choosing a Tokio runtime flavor',
    code: `// current_thread: 1 OS thread\nlet rt1 = Builder::new_current_thread().enable_time().build()?;\n// multi_thread: work-stealing pool\nlet rt4 = Builder::new_multi_thread().worker_threads(4).enable_time().build()?;`,
    mark: ['new_current_thread', 'new_multi_thread'],
    result: `current_thread: 8 tasks used 1 OS thread(s)\nmulti_thread(4): 8 tasks used 2 OS thread(s)`,
    say: 'The default #[tokio::main] uses multi_thread, moving tasks across worker threads. current_thread runs every task on a single OS thread.',
  },
  {
    name: 'Panicking task',
    title: 'JoinHandle catches task panics',
    code: `let bad = tokio::spawn(async {\n    panic!("boom");\n});\nmatch bad.await {\n    Ok(()) => println!("ok"),\n    Err(err) => println!("is_panic = {}, error = {err}", err.is_panic()),\n}`,
    mark: ['panic!("boom")', 'err.is_panic()'],
    result: `is_panic = true, error = task 10010 panicked with message "boom"`,
    say: 'Like std::thread::JoinHandle, a panic inside a spawned task does not crash the whole process; awaiting the JoinHandle returns Err(JoinError).',
  },
];
