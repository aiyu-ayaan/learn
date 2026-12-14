import type { Case } from '../../../Cases.svelte';

const build = `println!("cargo::rerun-if-changed=words.txt");
let words = fs::read_to_string("words.txt").unwrap();
let count = words.lines().count();
let code = format!("pub const WORDS: usize = {count};");
fs::write(Path::new(&out).join("words.rs"), code).unwrap();`;

export const cases: Case[] = [
  { name: '1. Build the script', code: 'build.rs', title: 'cargo compiles build.rs', result: 'a small program, only for your computer', say: 'A file called build.rs next to Cargo.toml is a program of its own. Cargo builds it first.' },
  { name: '2. Run it', code: build, mark: ['words.txt', 'words.rs'], title: 'The script writes a file', result: 'words.rs:\npub const WORDS: usize = 3;', say: 'It reads words.txt, which has three lines, and writes Rust code into a folder that Cargo chooses.' },
  { name: '3. Build your crate', code: 'include!(concat!(env!("OUT_DIR"), "/words.rs"));\n\nfn main() {\n    println!("{WORDS} words");\n}', mark: ['include!', 'WORDS'], title: 'Your code takes the file in', result: '3 words', say: 'include! puts the text of the file in its place. WORDS is now a normal constant.' },
];
