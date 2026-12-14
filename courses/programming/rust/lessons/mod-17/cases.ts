import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: 'Normal', code: '[dependencies]\nitoa = "1"', title: 'From crates.io', result: 'Cargo.toml', say: 'Cargo looks on crates.io, downloads the crate once, and keeps it in ~/.cargo.' },
  { name: 'Patch', code: '[patch.crates-io]\nitoa = { path = "itoa-fixed" }', title: 'From your folder', result: 'Cargo.toml', say: 'Every crate in the build that asks for itoa gets your copy. Use it to try out a repair.' },
  { name: 'Vendor', code: '[source.crates-io]\nreplace-with = "vendored-sources"\n\n[source.vendored-sources]\ndirectory = "vendor"', title: 'From the folder vendor', result: '.cargo/config.toml', say: 'cargo vendor copies all dependencies into your project and prints these lines. After that, no network is needed.' },
  { name: 'Private', code: '[registries.company]\nindex = "sparse+https://crates.example.com/index/"', title: 'From your own registry', result: '.cargo/config.toml', say: 'A dependency says where it comes from: billing = { version = "1", registry = "company" }.' },
];
