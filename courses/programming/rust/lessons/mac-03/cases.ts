// Results from real runs with rustc 1.100.1 (edition 2024).
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'ident, ty, literal',
    code: 'macro_rules! make_const {\n    ($name:ident : $t:ty = $val:literal) => {\n        const $name: $t = $val;\n    };\n}\n\nmake_const!(MAX_USERS: u32 = 500);\n\nfn main() {\n    println!("{MAX_USERS}");\n}',
    mark: ['$name:ident', '$t:ty', '$val:literal'],
    title: 'Matching three kinds of syntax',
    result: '500',
    say: 'Each fragment specifier matches one syntactic role: an identifier for the constant name, a type after :, and a literal value after =.',
  },
  {
    name: 'expr as fn name',
    code: 'macro_rules! make_fn {\n    ($name:expr) => {\n        fn $name() -> i32 { 42 }\n    };\n}\n\nmake_fn!(answer);',
    mark: ['$name:expr', 'fn $name()'],
    title: 'Fragment kind stays attached',
    result: 'error: expected identifier, found metavariable\n --> main.rs:3:12\n  |\n3 |         fn $name() -> i32 { 42 }\n  |            ^^^^^ expected identifier, found metavariable',
    say: 'Even though answer looks like an identifier, binding it as :expr turns it into an expression fragment. A function name needs :ident.',
  },
  {
    name: 'Overloaded arms',
    code: 'let empty: Vec<i32> = my_vec![];\nlet zeros = my_vec![0; 4];\nlet nums = my_vec![10, 20, 30,];\nprintln!("{empty:?}");\nprintln!("{zeros:?}");\nprintln!("{nums:?}");',
    mark: ['my_vec![]', 'my_vec![0; 4]', 'my_vec![10, 20, 30,]'],
    title: 'One macro, three call shapes',
    result: '[]\n[0, 0, 0, 0]\n[10, 20, 30]',
    say: 'Three arms in my_vec! handle empty brackets, a repeated element with ;, and a comma-separated list with an optional trailing comma.',
  },
  {
    name: '+ needs one',
    code: 'macro_rules! need_one {\n    ($($x:expr),+) => {\n        [ $($x),+ ]\n    };\n}\n\nfn main() {\n    let _a = need_one!();\n}',
    mark: ['$(', '),+', 'need_one!()'],
    title: '+ rejects an empty call',
    result: 'error: unexpected end of macro invocation\n --> main.rs:8:14\n  |\n8 |     let _a = need_one!();\n  |              ^^^^^^^^^^^ missing tokens in macro arguments\n  |\nnote: while trying to match meta-variable `$x:expr`',
    say: 'The + operator demands one or more repetitions. Use * when zero items should also match.',
  },
  {
    name: 'Key => value',
    code: 'macro_rules! map {\n    ($($k:expr => $v:expr),* $(,)?) => {{\n        let mut m = HashMap::new();\n        $(m.insert($k, $v);)*\n        m\n    }};\n}\n\nlet scores = map! { "ada" => 10, "lin" => 14, };',
    mark: ['$($k:expr => $v:expr),* $(,)?', '$(m.insert($k, $v);)*'],
    title: 'Two metavariables in one repetition',
    result: 'ada=10 lin=14',
    say: 'A single $(...),* group can bind both $k and $v on each pass, and the transcriber repeats m.insert($k, $v); once per pair.',
  },
  {
    name: 'Edition 2024 expr',
    code: 'macro_rules! pick_2024 {\n    ($e:expr) => { "matched :expr" };\n    (const $e:expr) => { "matched const arm" };\n}\nmacro_rules! pick_2021 {\n    ($e:expr_2021) => { "matched :expr_2021" };\n    (const $e:expr_2021) => { "matched const arm" };\n}\nprintln!("expr:      {}", pick_2024!(const { 1 + 1 }));\nprintln!("expr_2021: {}", pick_2021!(const { 1 + 1 }));',
    mark: ['$e:expr', '$e:expr_2021', 'const { 1 + 1 }'],
    title: 'const blocks in edition 2024',
    result: 'expr:      matched :expr\nexpr_2021: matched const arm',
    say: 'In edition 2024, :expr matches const { ... } and _ expressions directly. Use :expr_2021 only when migrating older macros that need the 2021 rule.',
  },
];
