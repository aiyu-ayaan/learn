// Results from real runs with rustc 1.100.1 (edition 2024).
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'while i < 8',
    code: `const fn squares() -> [u32; 8] {
    let mut t = [0; 8];
    let mut i = 0;
    while i < 8 {
        t[i] = (i * i) as u32;
        i += 1;
    }
    t
}

const TABLE: [u32; 8] = squares();
println!("{TABLE:?}");`,
    mark: ['const fn', 'const TABLE'],
    title: 'The table is built by the compiler',
    result: '[0, 1, 4, 9, 16, 25, 36, 49]',
    say: 'The compiler runs squares() while it builds the program. The finished array is stored in the binary.',
  },
  {
    name: 'while i <= 8',
    code: `const fn squares() -> [u32; 8] {
    let mut t = [0; 8];
    let mut i = 0;
    while i <= 8 {
        t[i] = (i * i) as u32;
        i += 1;
    }
    t
}

const TABLE: [u32; 8] = squares();`,
    mark: ['i <= 8'],
    title: 'The same mistake, found before the program exists',
    result: `error[E0080]: index out of bounds: the length is 8 but the index is 8
  --> main.rs:11:25
   |
11 | const TABLE: [u32; 8] = squares();
   |                         ^^^^^^^^^ evaluation of \`TABLE\` failed inside this call
   |
note: inside \`squares\`
  --> main.rs:5:9
   |
 5 |         t[i] = (i * i) as u32;
   |         ^^^^ the failure occurred here`,
    say: 'A panic during evaluation becomes a compile error. The note shows the line inside the const fn.',
  },
  {
    name: '200 + 100',
    code: `const LIMIT: u8 = 200 + 100;`,
    mark: ['200 + 100'],
    title: 'Overflow in a constant',
    result: `error[E0080]: attempt to compute \`200_u8 + 100_u8\`, which would overflow
 --> main.rs:1:19
  |
1 | const LIMIT: u8 = 200 + 100;
  |                   ^^^^^^^^^ evaluation of \`LIMIT\` failed here`,
    say: 'In a constant, overflow is always an error, in debug and in release builds alike.',
  },
  {
    name: 'const { }',
    code: `fn small<T>(value: T) -> T {
    const { assert!(size_of::<T>() <= 8, "T is too big") };
    value
}

println!("{}", small(5u64));
println!("{:?}", small([0u8; 16]));`,
    mark: ['const {', 'small([0u8; 16])'],
    title: 'A const block checks each copy of a generic function',
    result: `error[E0080]: evaluation panicked: T is too big
 --> main.rs:2:13
  |
2 |     const { assert!(size_of::<T>() <= 8, "T is too big") };
  |             ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ evaluation of \`small::<[u8; 16]>::{constant#0}\` failed here
note: the above error was encountered while instantiating \`fn small::<[u8; 16]>\``,
    say: 'small::<u64> passes. The copy for [u8; 16] fails, and the error names that copy.',
  },
  {
    name: 'at run time',
    code: `const fn square(n: u32) -> u32 {
    n * n
}

const SIZE: u32 = square(12);
let at_run_time = square(std::env::args().count() as u32 + 2);
println!("SIZE = {SIZE}");
println!("at run time: {at_run_time}");`,
    mark: ['square(std::env::args().count() as u32 + 2)'],
    title: 'A const fn is also a normal function',
    result: `SIZE = 144
at run time: 9`,
    say: 'The argument count is known only when the program runs, so this call runs then. With no arguments it is 1 + 2 = 3, and 3 * 3 = 9.',
  },
];
