// Results from real runs with rustc 1.100.1 (edition 2024).
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 's.len()',
    code: `let s = String::from("hello");
println!("{}", s.len());`,
    mark: ['s.len()'],
    title: 'Candidates: String, &String, &mut String',
    result: '5',
    say: 'String has an inherent len(&self). The first candidate type is String, then &String; len takes &String, so the dot adds the & for you.',
  },
  {
    name: 'b.to_uppercase()',
    code: `let b: Box<String> = Box::new(String::from("boxed"));
println!("{}", b.to_uppercase());`,
    mark: ['b.to_uppercase()'],
    title: 'Candidates: Box<String>, String, str, each with & and &mut',
    result: 'BOXED',
    say: 'Box<String> has no to_uppercase. Neither has String. The dot dereferences twice, to str, and finds to_uppercase(&self) on &str.',
  },
  {
    name: 'r.len()',
    code: `let s = String::from("hello");
let r: &&&String = &&&s;
println!("{}", r.len());`,
    mark: ['r.len()'],
    title: 'Candidates: &&&String, &&String, &String, String, …',
    result: '5',
    say: 'Each step removes one &. Three dereferences reach String, and len is found there.',
  },
  {
    name: 'w.len()',
    code: `struct Wrapper(Vec<i32>);

impl Deref for Wrapper {
    type Target = Vec<i32>;
    fn deref(&self) -> &Vec<i32> { &self.0 }
}

impl Wrapper {
    fn len(&self) -> usize { 99 }
}

let w = Wrapper(vec![1, 2, 3]);
println!("{}", w.len());
println!("{}", w.first().unwrap());`,
    mark: ['w.len()', 'w.first()'],
    title: 'The first candidate with the method wins',
    result: `99
1`,
    say: 'Wrapper comes before Vec<i32> in the list, so its own len wins. first exists only on [i32], so lookup goes on through Vec<i32> to the slice.',
  },
  {
    name: 'unsizing',
    code: `fn total(xs: &[i32]) -> i32 {
    xs.iter().sum()
}

let arr = [1, 2, 3];
let v = vec![4, 5];
println!("{}", total(&arr));
println!("{}", total(&v));

let items: Vec<Box<dyn Display>> =
    vec![Box::new(1), Box::new("two")];
for i in &items {
    println!("{i}");
}`,
    mark: ['total(&arr)', 'total(&v)', 'Box::new(1)'],
    title: 'Coercions at a function argument and a typed let',
    result: `6
9
1
two`,
    say: '&[i32; 3] becomes &[i32] by unsizing. &Vec<i32> becomes &[i32] by deref coercion. Box<i32> becomes Box<dyn Display> by unsizing.',
  },
];
