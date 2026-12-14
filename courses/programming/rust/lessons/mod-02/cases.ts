import type { Case } from '../../../Cases.svelte';

const code = `fn main() {}

mod kitchen {
    pub fn cook() {}

    pub mod oven {
        pub fn heat() {}
    }
}

mod bar {
    pub fn pour() {}
}`;

export const cases: Case[] = [
  { name: 'main', code, mark: ['fn main() {}'], title: 'crate::main', say: 'Everything outside a mod block belongs to the root module. Its name is crate.' },
  { name: 'cook', code, mark: ['pub fn cook() {}'], title: 'crate::kitchen::cook', say: 'One step from the root to kitchen, and one more to the function.' },
  { name: 'heat', code, mark: ['pub fn heat() {}'], title: 'crate::kitchen::oven::heat', say: 'A module can stand inside another one. The path gets one step longer.' },
  { name: 'pour', code, mark: ['pub fn pour() {}'], title: 'crate::bar::pour', say: 'bar is next to kitchen. The two do not know each other, unless they use a path.' },
];
