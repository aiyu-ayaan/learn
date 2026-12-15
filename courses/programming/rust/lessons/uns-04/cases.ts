// Results from real runs with rustc 1.100.1 (edition 2024, debug and --release) and rustc 1.102.0-nightly with miri 0.1.0 (nightly only).
// Outputs of UB programs are not reliable and vary by compiler version, flags, and machine.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Invalid bool (debug vs release)',
    code: 'fn main() {\n    let b: bool = unsafe { std::mem::transmute::<u8, bool>(2) };\n    println!("b = {b}");\n    match b {\n        true => println!("matched true"),\n        false => println!("matched false"),\n    }\n}',
    mark: ['transmute::<u8, bool>(2)'],
    title: 'Contradictory output that flips under --release',
    result: '// cargo run (debug)\nb = true\nmatched false\n\n// cargo run --release\nb = false\nmatched true',
    say: 'A bool may only hold 0 or 1. Transmuting 2 is undefined behaviour: debug printed true then matched false, while release flipped both lines. This output is not reliable and proves nothing.',
  },
  {
    name: 'Invalid bool (Miri, nightly)',
    code: '// cargo +nightly miri run\nfn main() {\n    let b: bool = unsafe { std::mem::transmute::<u8, bool>(2) };\n    println!("b = {b}");\n}',
    mark: ['transmute::<u8, bool>(2)'],
    title: 'Miri stops at the exact line',
    result: 'error: Undefined Behavior: constructing invalid value of type bool: encountered 0x02, but expected a boolean\n --> src/main.rs:2:28\n  |\n2 |     let b: bool = unsafe { std::mem::transmute::<u8, bool>(2) };\n  |                            ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ Undefined Behavior occurred here',
    say: 'Miri (nightly only) interprets the program and rejects the invalid byte 0x02 as soon as the bool is constructed, before println! even runs.',
  },
  {
    name: 'Aliasing &mut (debug vs release)',
    code: '#[inline(never)]\nfn bump(a: &mut i32, b: &mut i32) -> i32 {\n    *a = 1;\n    *b = 2;\n    *a\n}\n\nfn main() {\n    let mut x = 0;\n    let p = &raw mut x;\n    let out = unsafe { bump(&mut *p, &mut *p) };\n    println!("returned = {out}, x = {x}");\n}',
    mark: ['bump(&mut *p, &mut *p)'],
    title: 'Optimiser assumes &mut never aliases',
    result: '// cargo run (debug)\nreturned = 2, x = 2\n\n// cargo run --release\nreturned = 1, x = 2',
    say: 'Two live &mut references to x break Rust aliasing rules. Under --release, the optimiser assumed *b = 2 could not touch *a and returned 1 while x held 2. This output is not reliable.',
  },
  {
    name: 'Aliasing &mut (Miri, nightly)',
    code: '// cargo +nightly miri run\n#[inline(never)]\nfn bump(a: &mut i32, b: &mut i32) -> i32 {\n    *a = 1;\n    *b = 2;\n    *a\n}',
    mark: ['a: &mut i32, b: &mut i32'],
    title: 'Miri catches the aliasing violation',
    result: 'error: Undefined Behavior: trying to retag from <551> for Unique permission at alloc222[0x0], but that tag does not exist in the borrow stack for this location\n  --> src/main.rs:2:9\n   |\n 2 | fn bump(a: &mut i32, b: &mut i32) -> i32 {\n   |         ^ this error occurs as part of function-entry retag at alloc222[0x0..0x4]\nhelp: <551> was later invalidated at offsets [0x0..0x4] by a Unique retag\n  --> src/main.rs:11:38\n   |\n11 |     let out = unsafe { bump(&mut *p, &mut *p) };\n   |                                      ^^^^^^^',
    say: 'Miri (nightly only) tracks borrow provenance and reports that creating the second &mut *p invalidated the first one before bump even ran its first statement.',
  },
  {
    name: 'Unaligned read (debug vs release)',
    code: 'fn main() {\n    let bytes: [u8; 8] = [0, 1, 0, 0, 0, 0, 0, 0];\n    let p = unsafe { bytes.as_ptr().add(1) as *const u32 };\n    let n = unsafe { *p };\n    println!("{n}");\n}',
    mark: ['unsafe { *p }'],
    title: 'Debug check aborts; release prints 1',
    result: '// cargo run (debug)\nthread \'main\' panicked at src/main.rs:4:22:\nmisaligned pointer dereference: address must be a multiple of 0x4 but is 0x7ffe476fdf8d\n\n// cargo run --release\n1',
    say: 'Dereferencing a misaligned *const u32 is UB even on CPUs that allow unaligned loads. Debug caught it here, while release printed 1 quietly. Neither result is a safety guarantee.',
  },
  {
    name: 'Unaligned read (Miri, nightly)',
    code: '// cargo +nightly miri run\nfn main() {\n    let bytes: [u8; 8] = [0, 1, 0, 0, 0, 0, 0, 0];\n    let p = unsafe { bytes.as_ptr().add(1) as *const u32 };\n    let n = unsafe { *p };\n    println!("{n}");\n}',
    mark: ['unsafe { *p }'],
    title: 'Miri reports required alignment 4',
    result: 'error: Undefined Behavior: accessing memory based on pointer with alignment 1, but alignment 4 is required\n --> src/main.rs:4:22\n  |\n4 |     let n = unsafe { *p };\n  |                      ^^ Undefined Behavior occurred here',
    say: 'Miri (nightly only) catches the alignment mismatch deterministically. Replacing *p with p.read_unaligned() passes Miri and prints 1.',
  },
  {
    name: 'Stable refuses Miri',
    code: '// On the stable toolchain:\ncargo miri run',
    mark: ['cargo miri run'],
    title: 'Miri is nightly only',
    result: 'error: the \'miri\' component which provides the command \'cargo-miri\' is not available for the \'stable-x86_64-unknown-linux-gnu\' toolchain',
    say: 'Miri is not included on stable Rust. Install it on nightly with rustup +nightly component add miri, then invoke cargo +nightly miri run.',
  },
];
