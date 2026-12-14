import type { Case } from '../../../Cases.svelte';

// The same program, measured once on one computer with rustc 1.100.1: a loop with 200 million turns.
export const cases: Case[] = [
  { name: 'cargo build', code: '[profile.dev]\nopt-level = 0\ndebug = true\noverflow-checks = true\nincremental = true\ncodegen-units = 256\nlto = false', mark: ['opt-level = 0', 'overflow-checks = true'], title: 'Fast to build', result: 'Loop:  2676 ms\n200 + 100 in a u8:  panics', say: 'For the time in which you write and test. The compiler does little, so you wait less.' },
  { name: 'cargo build --release', code: '[profile.release]\nopt-level = 3\ndebug = false\noverflow-checks = false\nincremental = false\ncodegen-units = 16\nlto = false', mark: ['opt-level = 3', 'overflow-checks = false'], title: 'Fast to run', result: 'Loop:  317 ms\n200 + 100 in a u8:  44', say: 'For what you give to others. The compiler takes more time and writes better machine code.' },
];
