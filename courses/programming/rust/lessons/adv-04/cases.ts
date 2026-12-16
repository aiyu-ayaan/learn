// Results from real runs with rustc 1.100.1 (edition 2024).
import type { Case } from '../../../Cases.svelte';

const windows = `struct WindowsMut<'s> {
    data: &'s mut [i32],
    start: usize,
}`;

export const cases: Case[] = [
  {
    name: 'Iterator',
    code: `${windows}

impl<'s> Iterator for WindowsMut<'s> {
    type Item = &'s mut [i32];

    fn next(&mut self) -> Option<&'s mut [i32]> {
        let window = self.data.get_mut(self.start..self.start + 2)?;
        self.start += 1;
        Some(window)
    }
}`,
    mark: ["type Item = &'s mut [i32];"],
    title: 'Item has no way to name the borrow of self',
    result: `error: lifetime may not live long enough
  --> main.rs:12:9
   |
 6 | impl<'s> Iterator for WindowsMut<'s> {
   |      -- lifetime \`'s\` defined here
...
 9 |     fn next(&mut self) -> Option<&'s mut [i32]> {
   |             - let's call the lifetime of this reference \`'1\`
...
12 |         Some(window)
   |         ^^^^^^^^^^^^ method was supposed to return data with lifetime \`'s\` but it is returning data with lifetime \`'1\``,
    say: "The window is borrowed through &mut self, which lives for '1. Item is fixed for the whole iterator, so it can only say 's.",
  },
  {
    name: 'LendingIterator',
    code: `trait LendingIterator {
    type Item<'a>
    where
        Self: 'a;

    fn next<'a>(&'a mut self) -> Option<Self::Item<'a>>;
}

impl<'s> LendingIterator for WindowsMut<'s> {
    type Item<'a> = &'a mut [i32]
    where
        Self: 'a;

    fn next<'a>(&'a mut self) -> Option<&'a mut [i32]> {
        let window = self.data.get_mut(self.start..self.start + 2)?;
        self.start += 1;
        Some(window)
    }
}`,
    mark: ["type Item<'a>", "Self::Item<'a>"],
    title: "Item takes the lifetime of each call to next",
    result: '(compiles)',
    say: "Item<'a> is a family of types, one for each lifetime. next ties the window to the borrow of self in this one call.",
  },
  {
    name: 'while let',
    code: `let mut nums = [1, 2, 3, 4];
let mut it = WindowsMut { data: &mut nums, start: 0 };
while let Some(w) = it.next() {
    w[1] += w[0];
}
println!("{nums:?}");`,
    mark: ['it.next()'],
    title: 'Each window ends before the next one starts',
    result: '[1, 3, 6, 10]',
    say: 'Window [1, 2] makes 3. Window [3, 3] makes 6. Window [6, 4] makes 10. Each window overlaps the one before.',
  },
  {
    name: 'two windows',
    code: `let mut nums = [1, 2, 3, 4];
let mut it = WindowsMut { data: &mut nums, start: 0 };
let a = it.next().unwrap();
let b = it.next().unwrap();
a[0] = 9;
println!("{b:?}");`,
    mark: ['let b = it.next()'],
    title: 'The borrow checker still guards the overlap',
    result: `error[E0499]: cannot borrow \`it\` as mutable more than once at a time
  --> main.rs:30:13
   |
29 |     let a = it.next().unwrap();
   |             -- first mutable borrow occurs here
30 |     let b = it.next().unwrap();
   |             ^^ second mutable borrow occurs here
31 |     a[0] = 9;
   |     ---- first borrow later used here`,
    say: 'Two windows alive at once would both reach nums[1]. Because each window borrows it, the second next waits for a to end.',
  },
  {
    name: 'Pointer<T>',
    code: `trait PointerFamily {
    type Pointer<T>;
    fn new<T>(value: T) -> Self::Pointer<T>;
}

struct RcFamily;
struct ArcFamily;

impl PointerFamily for RcFamily {
    type Pointer<T> = Rc<T>;
    fn new<T>(value: T) -> Rc<T> { Rc::new(value) }
}

impl PointerFamily for ArcFamily {
    type Pointer<T> = Arc<T>;
    fn new<T>(value: T) -> Arc<T> { Arc::new(value) }
}

let a = RcFamily::new(5);
let b = ArcFamily::new("five");
println!("{a} {b}");`,
    mark: ['type Pointer<T>'],
    title: 'The parameter can be a type, too',
    result: '5 five',
    say: 'Pointer<T> is a generic associated type with a type parameter. Code written against PointerFamily can pick Rc or Arc in one place.',
  },
];
