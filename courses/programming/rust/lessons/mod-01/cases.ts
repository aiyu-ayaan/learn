import type { Case } from '../../../Cases.svelte';

// Built with cargo 1.100.1.
export const cases: Case[] = [
  { name: 'One program', code: 'shop/\n  Cargo.toml\n  src/\n    main.rs', mark: ['main.rs'], title: 'One binary crate', result: 'target/debug/shop', say: 'cargo new makes this. Cargo finds src/main.rs by its name and builds a program called shop.' },
  { name: 'Only a library', code: 'shop/\n  Cargo.toml\n  src/\n    lib.rs', mark: ['lib.rs'], title: 'One library crate', result: 'target/debug/libshop.rlib', say: 'cargo new --lib makes this. There is nothing to run. Other crates can use its functions.' },
  { name: 'Both', code: 'shop/\n  Cargo.toml\n  src/\n    lib.rs\n    main.rs', mark: ['lib.rs', 'main.rs'], title: 'Two crates in one package', result: 'target/debug/shop\ntarget/debug/libshop.rlib', say: 'The program uses the library as if it came from somewhere else: shop::total(2, 3).' },
  { name: 'More programs', code: 'shop/\n  Cargo.toml\n  src/\n    lib.rs\n    main.rs\n    bin/\n      report.rs', mark: ['lib.rs', 'main.rs', 'report.rs'], title: 'Three crates in one package', result: 'target/debug/shop\ntarget/debug/report\ntarget/debug/libshop.rlib', say: 'Each file in src/bin is one more program. Choose one with cargo run --bin report.' },
];
