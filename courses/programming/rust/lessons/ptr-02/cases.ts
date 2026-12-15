// Results from real runs with rustc 1.100.1. Errors are cut to their first lines.
import type { Case } from '../../../Cases.svelte';

const mybox = 'use std::ops::Deref;\n\nstruct MyBox<T>(T);\n\nimpl<T> Deref for MyBox<T> {\n    type Target = T;\n    fn deref(&self) -> &T {\n        &self.0\n    }\n}\n\n';

export const cases: Case[] = [
  { name: '*x', code: `${mybox}let x = MyBox(5);\nprintln!("{}", *x + 1);`, mark: ['*x', 'fn deref(&self) -> &T'], title: 'The star calls deref', result: '6', say: '*x on a type that is not a reference becomes *(x.deref()). deref returns a reference to the inside, and the star follows it.' },
  { name: 'No Deref', code: 'struct MyBox<T>(T);\n\nlet x = MyBox(5);\nprintln!("{}", *x);', mark: ['*x'], title: 'Nothing to follow', result: 'error[E0614]: type `MyBox<{integer}>` cannot be dereferenced', say: 'Without a Deref impl, the compiler has no way to look inside MyBox.' },
  { name: 'Coercion', code: `${mybox}fn hello(name: &str) {\n    println!("Hello, {name}!");\n}\n\nlet m = MyBox(String::from("Rust"));\nhello(&m);`, mark: ['hello(&m)'], title: '&MyBox<String> becomes &str', result: 'Hello, Rust!', say: 'hello wants &str, and gets &MyBox<String>. The compiler calls deref twice: MyBox to String, String to str.' },
  { name: 'By hand', code: `${mybox}let m = MyBox(String::from("Rust"));\nhello(&(*m)[..]);`, mark: ['&(*m)[..]'], title: 'Without coercion', result: 'Hello, Rust!', say: 'This is what the compiler writes for you: *m is the String, [..] is the whole str, & borrows it.' },
  { name: 'Methods', code: `${mybox}let m = MyBox(String::from("Rust"));\nprintln!("{}", m.len());`, mark: ['m.len()'], title: 'The dot looks inside too', result: '4', say: 'MyBox has no len method. The dot tries MyBox, then what it derefs to, String, and finds len there.' },
  { name: 'DerefMut', code: 'let mut b = Box::new(String::from("hi"));\nb.push(\'!\');\nlet r: &str = &b;\nprintln!("{r}");', mark: ["b.push('!')", '&str = &b'], title: 'Change through the pointer', result: 'hi!', say: 'Box implements DerefMut as well, so a method that needs &mut String works through it.' },
];
