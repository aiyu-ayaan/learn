// Results from real runs with rustc 1.100.1. Errors are cut to their first lines.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: 'Box<dyn Debug>', code: "Box<dyn Debug>\n// means\nBox<dyn Debug + 'static>", mark: ["+ 'static"], title: "Default: 'static", say: 'A box owns its content and may keep it as long as it likes. So, unless you say otherwise, what it holds may borrow nothing that could end.' },
  { name: "&'a dyn Debug", code: "&'a dyn Debug\n// means\n&'a (dyn Debug + 'a)", mark: ["+ 'a"], title: "Default: the reference's lifetime", say: 'Behind a reference, the hidden value only has to live as long as the reference. That is enough, because you can only reach it through the reference.' },
  { name: 'Box with + \'a', code: "fn boxed<'a, T: Debug + 'a>(value: T) -> Box<dyn Debug + 'a> {\n    Box::new(value)\n}\n\nlet name = String::from(\"Ada\");\nlet b = boxed(&name);\nprintln!(\"{b:?}\");", mark: ["T: Debug + 'a", "+ 'a>"], title: 'A box that may borrow', result: '"Ada"', say: "+ 'a replaces the default. The box may now hold &name, and the compiler keeps b from outliving name." },
  { name: 'Struct with &\'a T', code: "struct Holder<'a, T> {\n    item: &'a T,\n}\n\nlet n = 5;\nlet h = Holder { item: &n };", mark: ["&'a T"], title: "T: 'a is implied", result: '5', say: "A reference &'a T only makes sense if T itself lives for 'a. The compiler adds T: 'a for you, so you do not write it." },
];
