// Results from real runs with rustc 1.100.1. Errors are cut to their first lines.
import type { Case } from '../../../Cases.svelte';

const longer = "fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {\n    if a.len() >= b.len() { a } else { b }\n}\n\n";
export const cases: Case[] = [
  { name: 'Use inside', code: `${longer}let one = String::from("apple");\nlet result;\n{\n    let two = String::from("fig");\n    result = longer(&one, &two);\n    println!("{result}");\n}`, mark: ['println!("{result}");'], title: "'a: up to the inner brace", result: 'apple', say: "'a must fit inside the lives of both one and two. result is used before two is dropped, so it fits." },
  { name: 'Use outside', code: `${longer}let one = String::from("apple");\nlet result;\n{\n    let two = String::from("fig");\n    result = longer(&one, &two);\n}\nprintln!("{result}");`, mark: ['println!("{result}");'], title: "'a would need to outlive two", result: 'error[E0597]: `two` does not live long enough', say: "The result is apple, from one, and one is still alive. But the signature says the result may come from b, so the compiler must assume it does." },
  { name: 'Only from a', code: "fn first<'a, 'b>(a: &'a str, b: &'b str) -> &'a str {\n    a\n}\n\nlet one = String::from(\"apple\");\nlet result;\n{\n    let two = String::from(\"fig\");\n    result = first(&one, &two);\n}\nprintln!(\"{result}\");", mark: ["-> &'a str"], title: "Result tied to a only", result: 'apple', say: "Now the signature says the result comes from a. b has its own lifetime 'b, which may end early. two can be dropped." },
];
