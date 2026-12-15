// Results from real runs with rustc 1.100.1. Errors are cut to their first lines.
import type { Case } from '../../../Cases.svelte';

const body = "    let text = String::from(\"hello\");\n    f(&text)\n}\n\napply(|s| s.len())";

export const cases: Case[] = [
  { name: "One 'a", code: `fn apply<'a, F: Fn(&'a str) -> usize>(f: F) -> usize {\n${body}`, mark: ["<'a,", "&'a str"], title: 'The caller picks the lifetime', result: "error[E0597]: `text` does not live long enough\n  argument requires that `text` is borrowed for `'a`", say: "'a is a parameter of apply, so the caller chooses it, and it lasts at least as long as the call. text is made inside apply and dropped before apply returns. A borrow of text cannot last for 'a." },
  { name: "for<'a>", code: `fn apply<F: for<'a> Fn(&'a str) -> usize>(f: F) -> usize {\n${body}`, mark: ["for<'a>"], title: 'f accepts every lifetime', result: '5', say: "for<'a> moves the choice into f: for every lifetime 'a, f takes a &'a str. apply may hand f a borrow of its own local." },
  { name: 'Elided', code: `fn apply<F: Fn(&str) -> usize>(f: F) -> usize {\n${body}`, mark: ['Fn(&str)'], title: 'The usual way to write it', result: '5', say: "An elided lifetime inside Fn(...) means the same as for<'a>. Most higher-ranked bounds are written this way, without the for." },
  { name: 'Output too', code: "fn first(s: &str) -> &str {\n    &s[..1]\n}\n\nfn call<F>(f: F) -> String\nwhere\n    F: for<'a> Fn(&'a str) -> &'a str,\n{\n    let text = String::from(\"hello\");\n    f(&text).to_string()\n}\n\ncall(first)", mark: ["for<'a> Fn(&'a str) -> &'a str"], title: 'Input and output share the lifetime', result: 'h', say: "Here 'a ties the result to the argument, for every 'a. The function first fits: its elided signature says the same thing." },
];
