// Results from real runs with rustc 1.100.1 and rayon 1.12.0 (release profile for timings).
// Timings are from one run on one 8-thread machine and differ across hardware and runs.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Map and sum',
    code: `use rayon::prelude::*;

let nums: Vec<i64> = (1..=100_000).collect();
let seq_sum: i64 = nums.iter().map(|&x| x * x).sum();
let par_sum: i64 = nums.par_iter().map(|&x| x * x).sum();
println!("seq_sum = {seq_sum}");
println!("par_sum = {par_sum}");`,
    mark: ['par_iter()'],
    title: 'One method turns a loop parallel',
    result: 'seq_sum = 333338333350000\npar_sum = 333338333350000',
    say: 'Switching iter() to par_iter() splits the slice across Rayon threads, maps each number to its square, and sums the partial results back into the exact same answer.',
  },
  {
    name: 'Filter and collect',
    code: `let evens: Vec<i32> = (1..=10)
    .into_par_iter()
    .filter(|x| x % 2 == 0)
    .map(|x| x * 10)
    .collect();
println!("evens = {evens:?}");`,
    mark: ['into_par_iter()', '.collect()'],
    title: 'Output order is preserved',
    result: 'evens = [20, 40, 60, 80, 100]',
    say: 'Even though threads process chunks in parallel, collect() into a Vec places every matching item back in its original input order.',
  },
  {
    name: 'Reduce',
    code: `let words = ["rust", "threads", "rayon", "map", "reduce", "parallel"];
let longest = words
    .par_iter()
    .map(|w| w.len())
    .reduce(|| 0, |a, b| a.max(b));
println!("longest = {longest}");`,
    mark: ['reduce(|| 0, |a, b| a.max(b))'],
    title: 'Identity plus associative combiner',
    result: 'longest = 8',
    say: 'reduce takes an identity closure (0 for max on lengths) and an associative combiner (max). Because max groups the same way in any tree shape, the answer is deterministic.',
  },
  {
    name: 'Fold then reduce',
    code: `let (count, total) = nums
    .par_iter()
    .fold(|| (0_u64, 0_i64), |(c, s), &x| (c + 1, s + x))
    .reduce(|| (0, 0), |(c1, s1), (c2, s2)| (c1 + c2, s1 + s2));
println!("count = {count}, total = {total}");`,
    mark: ['.fold(', '.reduce('],
    title: 'One accumulator per chunk, merged at the end',
    result: 'count = 100000, total = 5000050000',
    say: 'fold builds one (count, total) pair per parallel chunk without locks, then reduce merges those pairs into one final pair.',
  },
  {
    name: 'CPU-bound speedup',
    code: `// Count primes in 2..200_000 (cargo run --release)
let p_seq = (2..200_000).filter(is_prime).count();
let p_par = (2..200_000).into_par_iter().filter(is_prime).count();`,
    mark: ['into_par_iter()'],
    title: 'Heavy work pays off',
    result: 'primes seq = 17984 in 17.6 ms\nprimes par = 17984 in 3.6 ms\nthreads = 8',
    say: 'One run on one 8-thread machine: checking 200,000 numbers does enough CPU work per chunk that parallel execution finished in 3.6 ms instead of 17.6 ms.',
  },
  {
    name: 'Too little work',
    code: `// Sum squares of 1..=100 (cargo run --release)
let s1: i64 = nums.iter().map(|&x| x * x).sum();
let s2: i64 = nums.par_iter().map(|&x| x * x).sum();`,
    mark: ['1..=100'],
    title: 'Parallel dispatch is not free',
    result: 'seq = 338350 in 0 us\npar = 338350 in 376 us',
    say: 'One run on one machine: 100 multiplications finish before the thread pool even wakes up. Only use par_iter() when the work outweighs coordination cost.',
  },
];
