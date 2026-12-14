import { freed, gone, letters, numbers, slice, step, string, trace } from '../../memory.ts';

const [pname, pcity] = [string('p.name', 'A', 3), string('p.city', 'B', 3)];
const name = string('name', 'A', 3);
const [A, B] = [letters('A', 'Ana'), letters('B', 'Rio')];
const v = string('v', 'A', 4, 4, { type: 'Vec<i32>' });
const left = slice('left', '&mut [i32]', 'A', 0, 2, 'mut');
const right = slice('right', '&mut [i32]', 'A', 2, 2, 'mut');

export const traces = [
  trace('Move one field', `struct Person { name: String, city: String }

fn main() {
    let p = Person { name: String::from("Ana"), city: String::from("Rio") };
    let name = p.name;
    println!("{name} {}", p.city);
}`, [
    step(4, { main: [pname, pcity] }, [A, B], 'p has two fields, and each one owns its letters.'),
    step(5, { main: [gone(pname, 'moved'), pcity, { ...name, copiedFrom: 'p.name' }] }, [A, B], 'Only p.name moves. p now has a hole, but p.city is untouched.'),
    step(6, { main: [gone(pname, 'moved'), pcity, name] }, [A, B], 'The field that did not move still works.', 'Ana Rio'),
    step(7, { main: [gone(pname, 'moved'), gone(pcity), gone(name)] }, [freed(A), freed(B)], 'name frees one text. p frees only what it still owns.', 'Ana Rio'),
  ], 'One square is one byte. The two fields of p are drawn as separate cards. In memory they are side by side in one value, and the compiler may choose their order.'),
  trace('Split a list', `fn main() {
    let mut v = vec![1, 2, 3, 4];
    let (left, right) = v.split_at_mut(2);
    left[0] = 9;
    right[0] = 8;
    println!("{v:?}");
}`, [
    step(2, { main: [v] }, [numbers('A', [1, 2, 3, 4])], 'v owns four numbers.'),
    step(3, { main: [v, left, right] }, [numbers('A', [1, 2, 3, 4])], 'One loan of v becomes two slices. They share no number, so both may write.'),
    step(4, { main: [v, left, right] }, [numbers('A', [9, 2, 3, 4])], 'left changes the first half.'),
    step(5, { main: [v, left, right] }, [numbers('A', [9, 2, 8, 4])], 'right changes the second half. This is the last use of both.'),
    step(6, { main: [v] }, [numbers('A', [9, 2, 8, 4])], 'The loans are over, and v can be read.', '[9, 2, 8, 4]'),
    step(7, { main: [gone(v)] }, [freed(numbers('A', [9, 2, 8, 4]))], 'v frees the numbers.', '[9, 2, 8, 4]'),
  ], 'One square is one byte. References leave the picture after their last use. This is an illustration: the compiler may store the parts of a Vec in another order.'),
];
