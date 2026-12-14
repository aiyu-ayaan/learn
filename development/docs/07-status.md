# Status and handover

Development was paused on 2026-12-15. This page says what exists, what was checked, what was not, and how to go on.

## Lessons

| Course | Written | Planned | Complete | Level target (37.5%) |
| --- | --- | --- | --- | --- |
| Rust | 90 | 240 | sections 0 to 6 | reached |
| Python | 10 | 112 | section 1 | 42 |
| JavaScript | 8 | 110 | section 1 | 41 |
| Go | 12 | 107 | section 1, and `mem-07` | 40 |
| C++ | 13 | 113 | section 1, and `cls-04` | 42 |
| Java | 12 | 121 | section 1, and `ref-02` | 45 |
| **All** | **145** | **803** | | |

The goal before the pause was to bring the other five courses to the same share as Rust. That needs about 155 more lessons. Sections 7 to 19 of Rust are another 150.

Section 0 of the other five courses is not written. For Java and C++ it needs newer tools than this computer has: Java 25 for `IO.println`, GCC 14 for `std::println`.

## What was checked

On 2026-12-15, with Python 3.14.6, Node 26.9.0, Go 1.22.2, g++ 13.3.0, Java 21 and rustc 1.100.1:

| Check | Result |
| --- | --- |
| `pnpm test` | 20 pass, 0 fail |
| `pnpm build` | 159 pages |
| `pnpm verify:traces` | no failure |
| `pnpm exec astro check` | 0 errors |
| Source links of the 35 newest lessons | 71 links, all open, all anchors found |
| Chrome at 390 and 1440 pixels: `name-05` to `name-10`, `val-05` to `val-08`, Go `bas-04` to `bas-11` | no fault in 36 page checks |

The Chrome check loads a page, presses every button, steps through the traces, gives every answer, and looks for sideways scroll, script errors and a completed lesson.

## What was not checked

- **C++ `bas-04` to `bas-12` and Java `bas-04` to `bas-11` were not opened in a browser.** The run was stopped. They build, and their traces are verified.
- Nobody has looked at the new drawings by eye: `Pairs`, `Reach`, `Floats`, `Units`, and the C++ and Java simulators `Deduce`, `Flags`, `Cast` and `Circuit`. The automatic check does not judge their look.
- The older Rust lessons were not all rerun after the last changes to `global.css` (long inline code now wraps).
- No learner has tested a lesson yet.
- The other five outlines were not compared with their official documentation, as was done for Rust in [05-coverage.md](05-coverage.md).

## Parts that lessons share

All are in `courses/programming/`. Import them with `../../../<file>`.

| File | Shows | Props |
| --- | --- | --- |
| `Cases.svelte` | Buttons that switch between pieces of code and their result | `cases`, `label`, `result`. Cases stand in `cases.ts` |
| `Ints.svelte` | Overflow of whole numbers | `lang`, `types` |
| `Sizes.svelte` | Size and range of number types | `types` |
| `Floats.svelte` | What a decimal number really stores | `wide`, `narrow`: the names of the 64-bit and the 32-bit type |
| `Units.svelte` | A text as bytes, UTF-16 units or code points | `unit` (`byte`, `utf16`, `point`), `length`, `index` with `#` for the number |
| `Pairs.svelte` | Equality and identity of two values | `pairs`. Write only results from a real run |
| `Reach.svelte` | When an object is freed | `mode`: `count` as in Python, `reach` as in JavaScript and Java |
| `names.ts` | Trace helpers `name` and `object` for Python, JavaScript and Java | |
| `rust/memory.ts` | Trace helpers `step`, `trace`, `value`, `int` and more, for all courses | `int` is labelled `i32`. Pass `{ type: 'int' }` in C++ and Java |

A trace that shows a function call needs the whole program as its source. `tools/verify-traces.mjs` puts loose lines into a main function, and leaves a source alone that has its own `main` (Go, C++, Java).

## Mistakes to avoid

- In MDX, write `cases={cases}`. The short form `{cases}` fails.
- In front matter, quote a value that contains `: ` or `#`.
- Inside the options of `<Ask>`, do not use `\'`. Use double quotes.
- Copy errors and output from a real run. Two claims that looked right were wrong when they were run.
- `pnpm build` succeeds only when the last line says how many pages were built. Read the log, not only its first lines.

## How to go on

1. Check the C++ and Java lessons named above in a browser at both widths: `pnpm build`, then `pnpm exec astro preview`.
2. Push `master` when you want it on GitHub. Local `master` is ahead of `origin/master`. Then close issues #13 to #16 as their checks are complete.
3. Write section 2 of each of the five courses, then 3, 4 and 5, until they reach the target. The rows are in each `outline.md`. Follow the [create-course skill](../../.claude/skills/create-course/SKILL.md).
4. Open decisions and later phases are in [TODO.md](../TODO.md).
