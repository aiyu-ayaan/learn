// Results from real runs with rustc 1.100.1. Errors are cut to their first lines.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: "&'static str", code: 'let s: &\'static str = "a literal";\nprintln!("{s}");', mark: ["&'static str"], title: 'A reference valid to the end', result: 'a literal', say: 'The letters of a literal are part of the program file. They are there before main starts and after it ends, so a reference to them is valid for the whole run.' },
  { name: 'static', code: 'static GREETING: &str = "hello";\nprintln!("{GREETING}");', mark: ['static GREETING'], title: 'A value for the whole run', result: 'hello', say: 'A static item has one fixed place in memory for the whole run of the program. References to it are &\'static.' },
  { name: "Not 'static", code: 'let name = String::from("Ada");\nlet r: &\'static str = &name;', mark: ['&name'], title: 'A local is not', result: 'error[E0597]: `name` does not live long enough', say: 'name is freed at the end of main. A reference to it cannot be valid for the whole run.' },
  { name: "T: 'static, owned", code: "fn keep<T: Debug + 'static>(value: T) -> Box<dyn Debug> {\n    Box::new(value)\n}\n\nkeep(String::from(\"owned text\"))\nkeep(42)", mark: ["T: Debug + 'static"], title: 'The bound is met', result: '"owned text" 42', say: "As a bound, T: 'static means: T holds no borrow that could end. A String and an i32 own everything they hold, so they meet it, though they are dropped long before the end." },
  { name: "T: 'static, borrowed", code: "fn keep<T: Debug + 'static>(value: T) -> Box<dyn Debug> {\n    Box::new(value)\n}\n\nlet name = String::from(\"local\");\nkeep(&name)", mark: ['&name'], title: 'The bound is not met', result: "error[E0597]: `name` does not live long enough\n  argument requires that `name` is borrowed for `'static`", say: "Here T is &String, a borrow of a local. It could end, so it does not meet T: 'static." },
];
