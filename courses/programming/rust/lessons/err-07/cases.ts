import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: 'Typed by a person', code: 'let text = read_line();\nlet age: u32 = text.trim().parse()?;', mark: ['?'], title: 'Return a Result', say: 'People make typing mistakes. A wrong age is normal, so the caller should get a chance to ask again.' },
  { name: 'A file or the network', code: 'let text = fs::read_to_string("config.toml")?;', mark: ['?'], title: 'Return a Result', say: 'A file can be missing, a server can be down. Your program can be perfect and this still fails.' },
  { name: 'A fixed value', code: 'let home: IpAddr = "127.0.0.1"\n    .parse()\n    .expect("a fixed address is valid");', mark: ['expect'], title: 'Panic with expect', say: 'You wrote the text yourself and know it parses. An Err would mean the program text is wrong: a bug. The message says what you assumed.' },
  { name: 'A broken contract', code: 'fn new(n: u8) -> Percent {\n    if n > 100 {\n        panic!("a percent must be 0 to 100, got {n}");\n    }\n    Percent(n)\n}', mark: ['panic!'], title: 'Panic', say: 'The function documents that it needs 0 to 100. A caller that passes 140 has a bug. Going on with a wrong value would hide it.' },
  { name: 'A test', code: '#[test]\nfn parses_port() {\n    let port: u16 = "8080".parse().unwrap();\n    assert_eq!(port, 8080);\n}', mark: ['unwrap'], title: 'Panic with unwrap', say: 'In a test, a panic is exactly how a failure is reported. Section 12 is about tests.' },
  { name: 'A first draft', code: 'let text = fs::read_to_string(path).unwrap();\nlet n: i32 = text.trim().parse().unwrap();', mark: ['unwrap'], title: 'Panic for now', say: 'While you try out an idea, unwrap keeps the code short. Each unwrap marks a place to handle the error later. Search for them before you share the program.' },
];
