// Results from real runs with rustc 1.100.1. The errors are cut to their first lines.
import type { Case } from '../../../Cases.svelte';

const impl = 'impl<T: PartialOrd + Display> Pair<T> {\n    fn show_larger(&self) { /* ... */ }\n}\n\n';
export const cases: Case[] = [
  { name: 'Pair<i32>', code: `${impl}Pair { a: 3, b: 7 }.show_larger();`, title: 'i32: PartialOrd + Display', result: 'larger: 7', say: 'i32 can be compared and printed. Both bounds hold, so the method exists for Pair<i32>.' },
  { name: 'Pair<&str>', code: `${impl}Pair { a: "pear", b: "apple" }.show_larger();`, title: '&str: PartialOrd + Display', result: 'larger: pear', say: 'Texts compare by their letters, and p comes after a. Both bounds hold.' },
  { name: 'Pair<Vec<i32>>', code: `${impl}let v = Pair { a: vec![1], b: vec![2] };\nprintln!("{}", v.a.len());`, title: 'Vec<i32>: not Display', result: '1', say: 'The Pair itself is fine: the struct has no bounds. Only show_larger is missing, because a Vec cannot be printed with {}.' },
  { name: 'Pair<Token>', code: `${impl}struct Token;\nPair { a: Token, b: Token }.show_larger();`, mark: ['show_larger'], title: 'Token: neither', result: 'error[E0599]: the method `show_larger` exists for struct\n`Pair<Token>`, but its trait bounds were not satisfied\nnote: the following trait bounds were not satisfied:\n      `Token: PartialOrd`\n      `Token: std::fmt::Display`', say: 'The method exists, but only for some T. The note lists each bound that Token does not meet.' },
];
