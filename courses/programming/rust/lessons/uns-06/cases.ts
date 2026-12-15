// Results from real runs with rustc 1.100.1 (edition 2024) and rustc 1.102.0-nightly with miri 0.1.0 (nightly only).
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Safe to_bits / ne_bytes',
    code: 'fn main() {\n    let x = 1.0_f32;\n    let bits = x.to_bits();\n    let bytes = x.to_ne_bytes();\n    let back = f32::from_ne_bytes(bytes);\n    println!("0x{bits:08x} {bytes:?} {back}");\n}',
    mark: ['to_bits()', 'to_ne_bytes()', 'from_ne_bytes(bytes)'],
    title: 'Zero unsafe, zero warnings',
    result: '0x3f800000 [0, 0, 128, 63] 1',
    say: 'Standard library methods reinterpret between f32, u32, and [u8; 4] in safe Rust with zero runtime cost and explicit byte-order choices (to_ne_bytes, to_le_bytes, to_be_bytes).',
  },
  {
    name: 'union field read',
    code: 'union FloatBits {\n    f: f32,\n    bits: u32,\n}\n\nfn main() {\n    let u = FloatBits { f: 1.0 };\n    let bits = unsafe { u.bits };\n    println!("0x{bits:08x}");\n}',
    mark: ['union FloatBits', 'unsafe { u.bits }'],
    title: 'Shared storage, unsafe read',
    result: '0x3f800000',
    say: 'A union stores all fields in the same 4 bytes with no tag. Writing a field is safe; reading a field requires unsafe because Rust does not know which field was written.',
  },
  {
    name: 'mem::transmute',
    code: 'use std::mem::transmute;\n\nfn main() {\n    let bytes: [u8; 4] = [0x00, 0x00, 0x80, 0x3f];\n    let via_transmute: f32 = unsafe { transmute(bytes) };\n    println!("{via_transmute}");\n}',
    mark: ['transmute(bytes)'],
    title: 'rustc itself warns: unnecessary transmute',
    result: 'warning: unnecessary transmute\n --> main.rs:5:39\n  |\n5 |     let via_transmute: f32 = unsafe { transmute(bytes) };\n  |                                       ^^^^^^^^^^^^^^^^\n  = help: there\'s also `from_le_bytes` and `from_be_bytes` if you expect a particular byte order\n  = note: `#[warn(unnecessary_transmutes)]` on by default\nhelp: replace this with\n  | 5 +     let via_transmute: f32 = unsafe { f32::from_ne_bytes(bytes) };\n\n1',
    say: 'In rustc 1.100.1, unnecessary_transmutes warns by default when a safe method like f32::from_ne_bytes or f32::to_bits already exists.',
  },
  {
    name: 'Size mismatch (E0512)',
    code: 'use std::mem::transmute;\n\nfn main() {\n    let x: u64 = unsafe { transmute(1_u32) };\n    println!("{x}");\n}',
    mark: ['transmute(1_u32)'],
    title: 'transmute checks size at compile time',
    result: 'error[E0512]: cannot transmute between types of different sizes, or dependently-sized types\n --> main.rs:4:27\n  |\n4 |     let x: u64 = unsafe { transmute(1_u32) };\n  |                           ^^^^^^^^^\n  = note: source type: `u32` (32 bits)\n  = note: target type: `u64` (64 bits)',
    say: 'transmute requires source and target types to have the exact same size. It does not widen or narrow numbers — use From or as for numeric conversion.',
  },
  {
    name: 'Non-Copy union field (E0740)',
    code: 'union Data {\n    num: u32,\n    text: String,\n}\n\nfn main() {\n    let _d = Data { num: 1 };\n}',
    mark: ['text: String'],
    title: 'Unions cannot drop fields automatically',
    result: 'error[E0740]: field must implement `Copy` or be wrapped in `ManuallyDrop<...>` to be used in a union\n --> main.rs:3:5\n  |\n3 |     text: String,\n  |     ^^^^^^^^^^^^\nhelp: wrap the field type in `ManuallyDrop<...>`',
    say: 'Because a union has no tag, Rust cannot know whether text holds a live String when Data drops. Non-Copy fields must be wrapped in ManuallyDrop.',
  },
  {
    name: 'Short write, wide read (Miri)',
    code: '// cargo +nightly miri run\nunion SmallOrBig {\n    byte: u8,\n    word: u32,\n}\n\nfn main() {\n    let u = SmallOrBig { byte: 7 };\n    let n = unsafe { u.word };\n    println!("{n}");\n}',
    mark: ['unsafe { u.word }'],
    title: 'Reading unwritten bytes is UB',
    result: 'error: Undefined Behavior: reading memory at alloc213[0x0..0x4], but memory is uninitialized at [0x1..0x4], and this operation requires initialized memory\n --> src/main.rs:8:22\n  |\n8 |     let n = unsafe { u.word };\n  |                      ^^^^^^ Undefined Behavior occurred here\nalloc213 (stack variable, size: 4, align: 4) {\n    07 __ __ __                                     | .░░░\n}',
    say: 'Writing byte: 7 only initialised byte 0 of the 4-byte union. Reading word reads 3 uninitialised bytes, which Miri (nightly only) catches as undefined behaviour.',
  },
];
