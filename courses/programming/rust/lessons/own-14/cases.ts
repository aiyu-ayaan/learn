// Every program here was compiled with rustc 1.100.1. `error` is the first error it gave.
export interface Fix { name: string; code: string; error?: string; why: string }
export interface Case { name: string; code: string; error: string; fixes: Fix[] }

const main = (body: string) => `fn main() {\n${body.split('\n').map((l) => `    ${l}`).join('\n')}\n}`;
const cart = (loop: string) => `struct Cart { items: Vec<u32>, total: u32 }

impl Cart {
    fn add(&mut self, price: u32) { self.total += price; }

    fn sum(&mut self) {
${loop.split('\n').map((l) => `        ${l}`).join('\n')}
    }
}

fn main() {
    let mut cart = Cart { items: vec![3, 5], total: 0 };
    cart.sum();
    cart.add(1);
    println!("{}", cart.total);
}`;

export const cases: Case[] = [
  {
    name: 'Keep an item, then push', error: 'E0502',
    code: main('let mut scores = vec![3, 5];\nlet first = &scores[0];\nscores.push(8);\nprintln!("{first}");'),
    fixes: [
      { name: 'Use it earlier', code: main('let mut scores = vec![3, 5];\nlet first = &scores[0];\nprintln!("{first}");\nscores.push(8);'), why: 'The loan ends before the change. It costs nothing, so look for this fix first.' },
      { name: 'Copy the value', code: main('let mut scores = vec![3, 5];\nlet first = scores[0];\nscores.push(8);\nprintln!("{first}");'), why: 'Without the &, first is its own number. For numbers, this is the simplest fix.' },
      { name: 'Borrow with &mut', error: 'E0499', code: main('let mut scores = vec![3, 5];\nlet first = &mut scores[0];\nscores.push(8);\nprintln!("{first}");'), why: 'A stronger loan makes it worse. The two loans still overlap, and now both want to write.' },
    ],
  },
  {
    name: 'Push while looping', error: 'E0502',
    code: main('let mut names = vec![String::from("Ana"), String::from("Bo")];\nfor name in &names {\n    if name == "Bo" {\n        names.push(String::from("Cy"));\n    }\n}\nprintln!("{}", names.len());'),
    fixes: [
      { name: 'Loop with &mut', error: 'E0499', code: main('let mut names = vec![String::from("Ana"), String::from("Bo")];\nfor name in &mut names {\n    if name == "Bo" {\n        names.push(String::from("Cy"));\n    }\n}\nprintln!("{}", names.len());'), why: 'A stronger loan does not help. The loop still holds the whole list, and push needs it too.' },
      { name: 'Decide, then change', code: main('let mut names = vec![String::from("Ana"), String::from("Bo")];\nlet found = names.iter().any(|name| name == "Bo");\nif found {\n    names.push(String::from("Cy"));\n}\nprintln!("{}", names.len());'), why: 'First read everything, then write. Two steps that do not overlap, and the code says more clearly what it does.' },
      { name: 'Loop over a clone', code: main('let mut names = vec![String::from("Ana"), String::from("Bo")];\nfor name in &names.clone() {\n    if name == "Bo" {\n        names.push(String::from("Cy"));\n    }\n}\nprintln!("{}", names.len());'), why: 'It works, because the loop reads another list. Every text is copied, so use it only for short lists.' },
    ],
  },
  {
    name: 'Call a method in a loop', error: 'E0502',
    code: cart('for item in &self.items {\n    self.add(*item);\n}'),
    fixes: [
      { name: 'Change the field', code: cart('for item in &self.items {\n    self.total += item;\n}'), why: 'The compiler sees two different fields: one is read, the other is changed. The method hid this, because &mut self borrows everything.' },
      { name: 'Use an index', code: cart('for i in 0..self.items.len() {\n    self.add(self.items[i]);\n}'), why: 'No loan lasts for the whole loop. Each round reads one number, copies it, and lets go.' },
      { name: 'Loop with &mut', error: 'E0499', code: cart('for item in &mut self.items {\n    self.add(*item);\n}'), why: 'The loop and the method now both want to write, and both need self.items.' },
    ],
  },
];
