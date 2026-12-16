// Results from real runs with rustc 1.100.1 (stable, 2026-11-25) and rustc 1.102.0-nightly (2026-11-29).
import type { Case } from '../../../Cases.svelte';

const program = `fn main() {
    let sum: Option<i32> = try { "4".parse::<i32>().ok()? + "5".parse::<i32>().ok()? };
    println!("{sum:?}");
}`;

export const cases: Case[] = [
  {
    name: '1 RFC',
    code: `rust-lang/rfcs on GitHub
  text/0243-trait-based-exception-handling.md`,
    title: 'An idea is written down and discussed',
    say: 'A substantial change starts as an RFC: a document that explains the design. The team for that area decides whether to accept it. try blocks were part of RFC 243.',
  },
  {
    name: '2 nightly',
    code: `#![feature(try_blocks)]

${program}`,
    mark: ['#![feature(try_blocks)]'],
    title: 'Built behind a feature gate, used on nightly',
    result: `$ rustc +nightly main.rs && ./main
Some(9)`,
    say: 'The code lands in the compiler, but only a crate that names the gate with #![feature] can use it, and only on nightly.',
  },
  {
    name: '3 stable, gate',
    code: `#![feature(try_blocks)]

${program}`,
    mark: ['#![feature(try_blocks)]'],
    title: 'Stable refuses every feature gate',
    result: `$ rustc main.rs
error[E0554]: \`#![feature]\` may not be used on the stable release channel
 --> main.rs:1:1
  |
1 | #![feature(try_blocks)]
  | ^^^^^^^^^^^^^^^^^^^^^^^`,
    say: 'The same file on stable 1.100.1. The stable compiler does not allow #![feature] at all.',
  },
  {
    name: '4 stable, no gate',
    code: program,
    mark: ['try {'],
    title: 'Without the gate: not yet part of the language',
    result: `$ rustc main.rs
error[E0658]: \`try\` expression is experimental
 --> main.rs:2:28
  |
2 |     let sum: Option<i32> = try { "4".parse::<i32>().ok()? + "5".parse::<i32>().ok()? };
  |                            ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  |
  = note: see issue #154391 <https://github.com/rust-lang/rust/issues/154391> for more information`,
    say: 'E0658 means: this exists, but is unstable. The note links the tracking issue, where you can follow the feature.',
  },
  {
    name: '5 stable',
    code: `fn always_ok() -> Result<u32, !> {
    Ok(42)
}`,
    mark: ['!'],
    title: 'Stabilised: no gate, on every channel',
    result: `$ rustc main.rs && ./main
n = 42`,
    say: 'After stabilisation the gate is removed, and the feature rides the trains to stable. The never type as a full type is one example (The never type).',
  },
];
