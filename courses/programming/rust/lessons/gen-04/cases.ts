// Output printed by a real run with rustc 1.100.1.
import type { Case } from '../../../Cases.svelte';

const trait = 'trait Summary {\n    fn author(&self) -> String;\n\n    fn summarize(&self) -> String {\n        format!("(read more from {}...)", self.author())\n    }\n}';
export const cases: Case[] = [
  { name: 'Post', code: `${trait}\n\nimpl Summary for Post {\n    fn author(&self) -> String { self.author.clone() }\n}`, mark: ['fn summarize(&self) -> String {'], title: 'p.summarize()', result: '(read more from ada...)', say: 'Post writes only author. summarize comes from the trait, and it calls the author of Post.' },
  { name: 'Tweet', code: `${trait}\n\nimpl Summary for Tweet {\n    fn author(&self) -> String { format!("@{}", self.user) }\n    fn summarize(&self) -> String { format!("{}: {}", self.author(), self.text) }\n}`, mark: ['fn summarize(&self) -> String { format!'], title: 't.summarize()', result: '@grace: short', say: 'Tweet writes its own summarize. That one replaces the default, for Tweet only.' },
];
