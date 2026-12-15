// Results from real runs with rustc 1.100.1 (edition 2024) and nightly Miri.
// UB outputs are shown only to demonstrate that optimiser assumptions break aliased code; UB output is never reliable.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Debug vs -O (UB)',
    title: 'Same UB program, two different outputs',
    code: `#[inline(never)]
fn read_write_read(a: &mut i32, b: &i32) -> (i32, i32) {
    let before = *b;
    *a = 10;
    let after = *b;
    (before, after)
}

fn main() {
    let mut x = 1;
    let p: *mut i32 = &raw mut x;
    let pair = unsafe { read_write_read(&mut *p, &*p) };
    println!("pair={pair:?} x={x}");
}`,
    mark: ['&mut *p, &*p', '*a = 10;'],
    result: `# rustc --edition 2024 main.rs && ./main
pair=(1, 10) x=10

# rustc --edition 2024 -O main.rs && ./main
pair=(1, 1) x=10`,
    say: 'With -O, the optimiser assumed a (&mut i32) cannot alias b (&i32), so it reused the first load of *b and returned (1, 1). Because this is UB, neither output is reliable.',
  },
  {
    name: 'Miri: aliasing (nightly)',
    title: 'Miri catches the aliased &mut and &',
    code: `#[inline(never)]
fn read_write_read(a: &mut i32, b: &i32) -> (i32, i32) {
    let before = *b;
    *a = 10;
    let after = *b;
    (before, after)
}
// Called as: unsafe { read_write_read(&mut *p, &*p) }`,
    mark: ['b: &i32'],
    result: `# cargo +nightly miri run (nightly only)
error: Undefined Behavior: trying to retag from <553> for SharedReadOnly permission at alloc213[0x0], but that tag does not exist in the borrow stack for this location
  --> src/main.rs:2:33
   |
 2 | fn read_write_read(a: &mut i32, b: &i32) -> (i32, i32) {
   |                                 ^ this error occurs as part of function-entry retag at alloc213[0x0..0x4]`,
    say: 'Under nightly Miri (Stacked Borrows), passing &mut *p invalidated the shared tag for &*p before read_write_read even ran its first line.',
  },
  {
    name: 'Stacked vs Tree Borrows',
    title: 'Two experimental aliasing models in nightly Miri',
    code: `fn main() {
    let mut x = 10i32;
    let r1: *mut i32 = &mut x;
    let r2: &mut i32 = &mut x;
    *r2 = 20;
    unsafe {
        *r1 = 30;
    }
    println!("{x}");
}`,
    mark: ['let r2: &mut i32 = &mut x;', '*r2 = 20;', '*r1 = 30;'],
    result: `# cargo +nightly miri run (Stacked Borrows)
error: Undefined Behavior: attempting a write access using <550> at alloc213[0x0], but that tag does not exist in the borrow stack for this location
help: <550> was later invalidated at offsets [0x0..0x4] by a Unique retag
 --> src/main.rs:4:24

# MIRIFLAGS="-Zmiri-tree-borrows" cargo +nightly miri run
error: Undefined Behavior: write access through <524> at alloc213[0x0] is forbidden
help: the accessed tag <524> later transitioned to Disabled due to a foreign write access
 --> src/main.rs:5:5`,
    say: 'Both nightly Miri models reject writing through r1 after r2 wrote to x: Stacked Borrows invalidates r1 on line 4 (reborrow), while Tree Borrows disables r1 on line 5 (foreign write).',
  },
  {
    name: 'Strict provenance: with_addr',
    title: 'Keep provenance when changing an address (stable)',
    code: `fn main() {
    let mut nums = [10i32, 20, 30];
    let p: *mut i32 = nums.as_mut_ptr();
    let addr = p.addr();
    let q = p.with_addr(addr + size_of::<i32>());
    unsafe {
        *q = 99;
    }
    println!("{nums:?}");
}`,
    mark: ['p.addr()', 'p.with_addr(addr + size_of::<i32>())'],
    result: `# rustc --edition 2024 main.rs && ./main
[10, 99, 30]

# cargo +nightly miri run (nightly only)
[10, 99, 30]`,
    say: 'with_addr builds a new pointer that inherits the provenance of p (the nums array) with the updated address. It runs cleanly on stable rustc 1.100.1 and passes Miri.',
  },
  {
    name: 'No provenance (UB)',
    title: 'An integer address alone has no provenance',
    code: `use std::ptr;

fn main() {
    let mut x = 10i32;
    let addr = (&raw mut x).addr();
    let q: *mut i32 = ptr::without_provenance_mut(addr);
    unsafe {
        *q = 99;
    }
    println!("{x}");
}`,
    mark: ['ptr::without_provenance_mut(addr)', '*q = 99;'],
    result: `# cargo +nightly miri run (nightly only)
error: Undefined Behavior: memory access failed: attempting to access 4 bytes, but got 0x2129c[noalloc] which is a dangling pointer (it has no provenance)
 --> src/main.rs:8:9
  |
8 |         *q = 99;
  |         ^^^^^^^ Undefined Behavior occurred here`,
    say: 'q holds the exact numeric address of x, yet without_provenance_mut carries no permission to touch any allocation. Dereferencing it is immediate UB.',
  },
];
