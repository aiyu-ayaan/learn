import type { Case } from '../../../Cases.svelte';

// Compiled with rustc 1.100.1 and --edition.
const code = 'let async = 1;\nlet gen = 2;\n\nfor x in [1, 2].into_iter() {\n    let y: i32 = x;\n}\n\nif let Some(n) = seat && n > 10 {}';
export const cases: Case[] = [
  { name: '2015', code, mark: ['if let Some(n) = seat && n > 10 {}', 'let y: i32 = x;'], title: '2 places refused', say: 'async is a normal name here. The loop over an array gives references, and let chains are not known.' },
  { name: '2018', code, mark: ['let async = 1;', 'let y: i32 = x;', 'if let Some(n) = seat && n > 10 {}'], title: '3 places refused', say: 'async became a keyword. From now on it is needed for asynchronous code.' },
  { name: '2021', code, mark: ['let async = 1;', 'if let Some(n) = seat && n > 10 {}'], title: '2 places refused', say: 'The loop over an array now gives the items themselves.' },
  { name: '2024', code, mark: ['let async = 1;', 'let gen = 2;'], title: '2 places refused', say: 'Let chains work. gen became a keyword, kept for later.' },
];
