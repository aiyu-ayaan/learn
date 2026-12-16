// Results from real runs with rustc 1.100.1, -C opt-level=3, on an Intel Core i5-10200H (x86-64 Linux).
// Times are from this one computer: yours will differ, but the ratio is the point.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'allocations',
    code: `let mut v = Vec::new();
let mut changes = 0;
let mut last = v.capacity();
for i in 0..1000 {
    v.push(i);
    if v.capacity() != last {
        changes += 1;
        last = v.capacity();
    }
}
println!("capacity changes: {changes}, final capacity: {last}");

let mut w = Vec::with_capacity(1000);
let start = w.capacity();
for i in 0..1000 {
    w.push(i);
}
println!("with_capacity: {start} -> {}", w.capacity());`,
    mark: ['Vec::new()', 'Vec::with_capacity(1000)'],
    title: 'Each capacity change is a new buffer and a copy',
    result: `capacity changes: 9, final capacity: 1024
with_capacity: 1000 -> 1000`,
    say: 'Vec::new grew 9 times in this run: 4, 8, 16 … 1024. Asking for 1000 places at once made one buffer and no copies.',
  },
  {
    name: 'bounds checks',
    code: `pub fn sum_index(v: &[u64], n: usize) -> u64 {
    let mut s = 0;
    for i in 0..n {
        s += v[i];
    }
    s
}

pub fn sum_iter(v: &[u64]) -> u64 {
    v.iter().sum()
}`,
    mark: ['v[i]', 'v.iter()'],
    title: 'Count calls to panic_bounds_check in the assembly',
    result: `sum_index: 1
sum_iter: 0`,
    say: 'n may be larger than v.len(), so v[i] keeps its check. The iterator cannot run past the end, so it needs none.',
  },
  {
    name: 'memory order',
    code: `const N: usize = 4096;
// grid: Vec<u32> with N * N values, row after row

fn sum_rows(grid: &[u32]) -> u64 {
    let mut total = 0u64;
    for r in 0..N {
        for c in 0..N {
            total += grid[r * N + c] as u64;
        }
    }
    total
}

// sum_cols: the same, with the two loops swapped`,
    mark: ['grid[r * N + c]'],
    title: 'The same 64 MiB, read in two orders',
    result: `row by row:       50331645 in 4.77011ms
column by column: 50331645 in 105.215563ms`,
    say: 'Row by row reads neighbouring bytes, which arrive together in the cache. Column by column jumps 16 KiB each step. Three runs gave 21 to 27 times slower.',
  },
  {
    name: 'inlining',
    code: `#[inline(never)]
fn double(x: u32) -> u32 {
    x * 2
}

println!("{}", double(black_box(21)));`,
    mark: ['#[inline(never)]'],
    title: 'LLVM IR of main, with and without the attribute',
    result: `with #[inline(never)]:
  %1 = call fastcc noundef i32 @_RNvCs4BMjhIKUTIR_3inl6double(i32 noundef %0)

without it:
  %1 = shl i32 %0, 1`,
    say: 'Without the attribute, LLVM copied the body into main: one shift left, no call. The attribute keeps a real call.',
  },
];
// The Check question's numbers: 1,000,000 Points of 64 bytes, summing x: 3.1 ms; a Vec<f32> of the same x values: 1.0 ms (three runs each).
