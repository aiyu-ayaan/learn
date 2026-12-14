import type { Case } from '../../../Cases.svelte';

// Folders as cargo 1.100.1 makes them.
export const cases: Case[] = [
  { name: 'Two packages', code: 'app/\n  Cargo.toml\n  Cargo.lock\n  src/main.rs\n  target/\nstore/\n  Cargo.toml\n  Cargo.lock\n  src/lib.rs\n  target/', mark: ['Cargo.lock', 'target/'], title: 'Two of everything', say: 'Each package chooses its own versions and builds every dependency for itself.' },
  { name: 'One workspace', code: 'shop/\n  Cargo.toml\n  Cargo.lock\n  target/\n  app/\n    Cargo.toml\n    src/main.rs\n  store/\n    Cargo.toml\n    src/lib.rs', mark: ['Cargo.lock', 'target/'], title: 'One lock file, one target folder', say: 'All members use the same versions. A dependency that both need is built once.' },
];
