// Output printed by a real run with rustc 1.100.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: 'The trait', code: 'trait Summary {\n    fn summarize(&self) -> String;\n}', mark: ['fn summarize(&self) -> String;'], title: 'A promise without a body', say: 'The trait names a method and its signature. It has no body: each type writes its own.' },
  { name: 'impl for Post', code: 'impl Summary for Post {\n    fn summarize(&self) -> String {\n        format!("{}: {}", self.author, self.text)\n    }\n}', mark: ['impl Summary for Post'], title: 'notify(&p)', result: 'New: ada: hello', say: 'Post keeps its promise with the author and the text.' },
  { name: 'impl for Reading', code: 'impl Summary for Reading {\n    fn summarize(&self) -> String {\n        format!("{} at {}", self.celsius, self.place)\n    }\n}', mark: ['impl Summary for Reading'], title: 'notify(&r)', result: 'New: -3.5 at Oslo', say: 'A weather reading has no author at all. It keeps the same promise in its own way.' },
  { name: 'The user', code: 'fn notify(item: &impl Summary) {\n    println!("New: {}", item.summarize());\n}', mark: ['impl Summary'], title: 'Any type with the trait', say: 'notify does not know Post or Reading. It only asks for a type that implements Summary.' },
];
