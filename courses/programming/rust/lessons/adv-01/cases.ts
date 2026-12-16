// Results from real runs with rustc 1.100.1 (edition 2024).
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'continue',
    code: `let mut total: u32 = 0;
for text in ["4", "x", "5"] {
    let n: u32 = match text.parse() {
        Ok(n) => n,
        Err(_) => continue,
    };
    total += n;
}
println!("total = {total}");`,
    mark: ['continue'],
    title: 'One arm gives a u32, the other leaves the loop turn',
    result: 'total = 9',
    say: 'continue has type !. It never produces a value, so it fits where the u32 is expected. "x" is skipped.',
  },
  {
    name: 'fn -> !',
    code: `fn fail(msg: &str) -> ! {
    panic!("{msg}");
}

fn half(n: u32) -> u32 {
    if n % 2 == 0 { n / 2 } else { fail("odd") }
}

println!("{}", half(10));
println!("{}", half(7));`,
    mark: ['-> !', 'fail("odd")'],
    title: 'A function that never returns',
    result: `5

thread 'main' (24004) panicked at main.rs:2:5:
odd`,
    say: 'fail promises never to return. Its call stands in the else arm of a u32 if, and the compiler accepts it.',
  },
  {
    name: 'exit',
    code: `let v = loop {
    break 7;
};
let w: String = if v > 5 {
    String::from("big")
} else {
    std::process::exit(1)
};
println!("{v} {w}");`,
    mark: ['std::process::exit(1)'],
    title: 'The standard library has diverging functions too',
    result: '7 big',
    say: 'std::process::exit returns !. A loop without a break would have type ! as well; this one breaks with 7.',
  },
  {
    name: 'Result<_, !>',
    code: `fn always_ok() -> Result<u32, !> {
    Ok(42)
}

let Ok(n) = always_ok();
println!("n = {n}");`,
    mark: ['!', 'let Ok(n)'],
    title: 'An error that can never happen',
    result: 'n = 42',
    say: 'No value has type !, so Err cannot exist. The pattern Ok(n) covers every case and needs no else.',
  },
];
