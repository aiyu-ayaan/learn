import type { Case } from '../../../Cases.svelte';

// Tried with cargo 1.100.1.
export const cases: Case[] = [
  { name: 'Shorter commands', code: '[alias]\nr = "run --release"', title: '.cargo/config.toml', result: 'cargo r      runs  cargo run --release', say: 'An alias is a short name for a command that you type often.' },
  { name: 'Environment', code: '[env]\nGREETING = "hi"', title: '.cargo/config.toml', result: 'env!("GREETING")  is  "hi"', say: 'Cargo sets this variable while it builds and runs your program.' },
  { name: 'Target folder', code: '[build]\ntarget-dir = "out"', title: '.cargo/config.toml', result: 'out/debug/app', say: 'Build results go to another folder, for example on a faster disk.' },
  { name: 'Lints', code: '[lints.rust]\nunused_variables = "deny"', title: 'Cargo.toml', result: 'error: unused variable: `n`', say: 'This belongs to the project, so it stands in Cargo.toml. Everyone who builds it gets the same rules.' },
  { name: 'Waiting time', code: '[registry]\nglobal-min-publish-age = "7 days"', title: '.cargo/config.toml', result: 'versions younger than a week are ignored', say: 'The cooldown from the lesson about dependencies.' },
];
