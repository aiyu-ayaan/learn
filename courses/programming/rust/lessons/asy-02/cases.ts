// Results from real runs with rustc 1.100.1 (edition 2024) and tokio 1.54.2 on Linux.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Call then .await',
    title: 'Body runs only at .await',
    code: `async fn greet() {\n    println!("inside greet");\n}\n\n#[tokio::main(flavor = "current_thread")]\nasync fn main() {\n    let fut = greet();\n    println!("after calling greet");\n    fut.await;\n    println!("after await");\n}`,
    mark: ['let fut = greet();', 'fut.await;'],
    result: `after calling greet\ninside greet\nafter await`,
    say: 'Calling greet() builds a future value and stops. "inside greet" prints only when fut.await starts polling it.',
  },
  {
    name: 'Ignored future',
    title: 'Warning and no output',
    code: `async fn greet() {\n    println!("inside greet");\n}\n\nfn main() {\n    greet();\n    println!("main done");\n}`,
    mark: ['greet();'],
    result: `warning: unused implementer of \`Future\` that must be used\n --> main.rs:6:5\n  |\n6 |     greet();\n  |     ^^^^^^^\n  |\n  = note: futures do nothing unless you \`.await\` or poll them\n\nmain done`,
    say: 'Because Future is #[must_use], rustc warns when a future is dropped unpolled. The body of greet never executes.',
  },
  {
    name: 'async block',
    title: 'Borrows like a closure',
    code: `let name = String::from("Rust");\nlet borrowed = async {\n    println!("borrowed: {name}");\n};\nprintln!("before borrowed.await: {name}");\nborrowed.await;`,
    mark: ['async {'],
    result: `before borrowed.await: Rust\nborrowed: Rust`,
    say: 'An async { ... } block creates a future inline and borrows captured variables until the future finishes.',
  },
  {
    name: 'async move',
    title: 'Takes ownership into the future',
    code: `let name = String::from("Rust");\nlet moved = async move {\n    println!("moved: {name}");\n};\nmoved.await;`,
    mark: ['async move {'],
    result: `moved: Rust`,
    say: 'Adding move transfers ownership of captured variables into the future, which is required when the future outlives the current scope.',
  },
];
