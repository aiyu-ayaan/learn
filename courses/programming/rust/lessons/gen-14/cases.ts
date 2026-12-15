// Results from real runs with rustc 1.100.1. Errors are cut to their first lines.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: 'Your trait, your type', code: 'trait Describe { /* ... */ }\nstruct List(Vec<String>);\n\nimpl Describe for List { /* ... */ }', mark: ['impl Describe for List'], title: 'Allowed', say: 'Both are yours. No other crate can write this impl, so no conflict is possible.' },
  { name: 'Their trait, your type', code: 'struct List(Vec<String>);\n\nimpl fmt::Display for List { /* ... */ }', mark: ['impl fmt::Display for List'], title: 'Allowed', say: 'Display is from std, but List is yours. Only your crate can implement anything for List.' },
  { name: 'Your trait, their type', code: 'trait Describe { /* ... */ }\n\nimpl Describe for i32 { /* ... */ }', mark: ['impl Describe for i32'], title: 'Allowed', say: 'i32 belongs to std, but Describe is yours. Only your crate can implement Describe.' },
  { name: 'Their trait, their type', code: 'impl fmt::Display for Vec<String> {\n    /* ... */\n}', mark: ['impl fmt::Display for Vec<String>'], title: 'The orphan rule forbids it', result: 'error[E0117]: only traits defined in the current crate can be\nimplemented for types defined outside of the crate', say: 'Neither is yours. If this were allowed, two crates could both write it, and a program using both would have two answers.' },
  { name: 'The newtype way out', code: 'struct List(Vec<String>);\n\nimpl fmt::Display for List {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        write!(f, "[{}]", self.0.join(", "))\n    }\n}', mark: ['struct List(Vec<String>);'], title: 'A local wrapper', result: '[a, b]', say: 'Wrap the foreign type in a tuple struct of your own. Now the type is yours, and the impl is allowed. The Vec is still there as l.0.' },
];
