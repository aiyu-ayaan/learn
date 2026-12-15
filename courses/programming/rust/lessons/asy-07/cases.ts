// Results from real runs with rustc 1.100.1 (edition 2024) and tokio 1.54.2 on Linux.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Sequential .await',
    title: 'Waits one after another (112 ms)',
    code: `let a = fetch("slow", 80).await;\nlet b = fetch("fast", 30).await;\nprintln!("got ({a}, {b}) in {} ms", start.elapsed().as_millis());`,
    mark: ['.await;'],
    result: `finished slow\ndropped slow\nfinished fast\ndropped fast\ngot (slow, fast) in 112 ms`,
    say: 'Sequential .await finishes and drops "slow" before "fast" even starts, taking the sum of both waits (~112 ms).',
  },
  {
    name: 'tokio::join!',
    title: 'Runs all, waits for slowest (81 ms)',
    code: `let (a, b) = tokio::join!(\n    fetch("slow", 80),\n    fetch("fast", 30),\n);\nprintln!("got ({a}, {b}) in {} ms", start.elapsed().as_millis());`,
    mark: ['tokio::join!'],
    result: `finished fast\ndropped fast\nfinished slow\ndropped slow\ngot (slow, fast) in 81 ms`,
    say: 'join! polls both futures concurrently on the same task. "fast" finishes first, and join! returns ("slow", "fast") once both complete (~81 ms).',
  },
  {
    name: 'tokio::select!',
    title: 'Races and drops the loser (31 ms)',
    code: `let winner = tokio::select! {\n    v = fetch("slow", 80) => v,\n    v = fetch("fast", 30) => v,\n};\nprintln!("winner: {winner} in {} ms", start.elapsed().as_millis());`,
    mark: ['tokio::select!'],
    result: `finished fast\ndropped fast\ndropped slow\nwinner: fast in 31 ms`,
    say: 'select! returns as soon as the first branch completes ("fast" at 31 ms). Notice "dropped slow" ran without "finished slow": the losing future was dropped.',
  },
  {
    name: 'tokio::try_join!',
    title: 'Short-circuits on first Err (31 ms)',
    code: `let res = tokio::try_join!(\n    fetch_result("slow", 80, true),\n    fetch_result("fast", 30, false),\n);\nprintln!("try_join: {res:?} in {} ms", start.elapsed().as_millis());`,
    mark: ['tokio::try_join!'],
    result: `err fast\ndropped fast\ndropped slow\ntry_join: Err("fast") in 31 ms`,
    say: 'try_join! waits for all branches to return Ok, or stops immediately on the first Err and drops the remaining futures.',
  },
];
