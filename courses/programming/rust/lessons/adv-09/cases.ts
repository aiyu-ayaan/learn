// Results from real runs with rustc 1.100.1 (edition 2024).
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'newtype',
    code: `struct Meters(f64);
struct Feet(f64);

fn climb(height: Meters) {
    println!("climbing {} m", height.0);
}

let tower = Meters(330.0);
climb(tower);
let plane = Feet(30000.0);
climb(plane);`,
    mark: ['struct Meters(f64);', 'climb(plane);'],
    title: 'Newtype: same bytes, different meaning',
    result: `error[E0308]: mismatched types
  --> main.rs:12:11
   |
12 |     climb(plane);
   |     ----- ^^^^^ expected \`Meters\`, found \`Feet\`
   |     |
   |     arguments to this function are incorrect`,
    say: 'Both are one f64 in memory. The type keeps feet out of a function that wants metres.',
  },
  {
    name: 'builder',
    code: `impl RequestBuilder {
    fn new(url: &str) -> Self {
        RequestBuilder { url: url.to_string(), method: "GET".to_string(), retries: 0 }
    }
    fn method(mut self, m: &str) -> Self { self.method = m.to_string(); self }
    fn retries(mut self, n: u32) -> Self { self.retries = n; self }
    fn build(self) -> Request {
        Request { url: self.url, method: self.method, retries: self.retries }
    }
}

let a = RequestBuilder::new("/users").build();
let b = RequestBuilder::new("/users").method("POST").retries(3).build();
println!("{a:?}");
println!("{b:?}");`,
    mark: ['.method("POST").retries(3)'],
    title: 'Builder: name only the settings you change',
    result: `Request { url: "/users", method: "GET", retries: 0 }
Request { url: "/users", method: "POST", retries: 3 }`,
    say: 'Each setter takes the builder by value and returns it, so calls chain. Settings you leave out keep their defaults.',
  },
  {
    name: 'guard',
    code: `struct Indent<'a> {
    depth: &'a mut usize,
}

impl<'a> Indent<'a> {
    fn new(depth: &'a mut usize) -> Self {
        *depth += 1;
        Indent { depth }
    }
}

impl Drop for Indent<'_> {
    fn drop(&mut self) { *self.depth -= 1; }
}

let mut depth = 0;
{
    let guard = Indent::new(&mut depth);
    println!("inside: {}", guard.depth);
}
println!("after: {depth}");`,
    mark: ['impl Drop for Indent'],
    title: 'Guard: undo the change when the value ends',
    result: `inside: 1
after: 0`,
    say: 'new does the change, Drop undoes it. Every way out of the block, also an early return or a panic, runs drop.',
  },
  {
    name: 'visitor',
    code: `trait Visitor {
    type Out;
    fn num(&mut self, n: i64) -> Self::Out;
    fn add(&mut self, a: &Expr, b: &Expr) -> Self::Out;
    fn mul(&mut self, a: &Expr, b: &Expr) -> Self::Out;
}

// Eval returns i64, Show returns String.
let e = Mul(Box::new(Add(Box::new(Num(2)), Box::new(Num(3)))), Box::new(Num(4)));
println!("{} = {}", walk(&mut Show, &e), walk(&mut Eval, &e));`,
    mark: ['trait Visitor'],
    title: 'Visitor: many operations over one data structure',
    result: '(2 + 3) * 4 = 20',
    say: 'The tree is written once. Each new operation is one more type that implements Visitor.',
  },
  {
    name: 'typestate',
    code: `struct Draft;
struct Approved;

struct Post<State> {
    text: String,
    _state: State,
}

impl Post<Draft> {
    fn new(text: &str) -> Self {
        Post { text: text.to_string(), _state: Draft }
    }
    fn approve(self) -> Post<Approved> {
        Post { text: self.text, _state: Approved }
    }
}

impl Post<Approved> {
    fn publish(&self) { println!("published: {}", self.text); }
}

let post = Post::new("hello");
let post = post.approve();
post.publish();`,
    mark: ['impl Post<Approved>'],
    title: 'Typestate: the state is part of the type',
    result: 'published: hello',
    say: 'publish exists only on Post<Approved>. approve takes the draft by value, so the draft cannot be used again.',
  },
];
