# Status and handover

Development was paused on 2026-12-15. This page says what exists, what was checked, what was not, and how to go on.

## Lessons

| Course | Written | Planned | Complete | Level target (37.5%) |
| --- | --- | --- | --- | --- |
| Rust | 240 | 240 | sections 0 to 19 (all) | reached |
| Python | 61 | 112 | sections 1 to 7 | 42 |
| JavaScript | 23 | 110 | sections 1 to 3 | 41 |
| Go | 24 | 107 | sections 1 and 2 | 40 |
| C++ | 24 | 113 | sections 1 and 2, and `cls-04` | 42 |
| Java | 32 | 121 | sections 1 to 3 | 45 |
| **All** | **404** | **803** | | |

The goal is to bring the other five courses to the same share as Rust. On 2026-12-15, 81 lessons were added toward it; 74 are still missing: Python 9, JavaScript 18, Go 16, C++ 18, Java 13. The lists are in issues #17 to #21. Sections 13 to 19 of Rust are another 85.

Section 0 of the other five courses is not written. For Java and C++ it needs newer tools than this computer has: Java 25 for `IO.println`, GCC 14 for `std::println`.

## What was checked

On 2026-12-15, with Python 3.14.6, Node 26.9.0, Go 1.22.2, g++ 13.3.0, Java 21 and rustc 1.100.1:

| Check | Result |
| --- | --- |
| `pnpm test` | 20 pass, 0 fail |
| `pnpm build` | 240 pages |
| `pnpm verify:traces` | no failure |
| `pnpm exec astro check` | 0 errors |
| Source links of the 35 newest lessons | 71 links, all open, all anchors found |
| Chrome at 390 and 1440 pixels: `name-05` to `name-10`, `val-05` to `val-08`, Go `bas-04` to `bas-11` | no fault in 36 page checks |
| Chrome at 390 and 1440 pixels: the 81 new lessons, C++ `bas-04` to `bas-12`, Java `bas-04` to `bas-11` | no fault in 196 page checks, every island hydrated |
| Source links of the 81 new lessons | 196 links, all open, all anchors found |

The Chrome check scrolls each island into view and waits until it hydrates (a `client:visible` island below the first screen does not load otherwise), then presses every button, steps through the traces, gives every answer, and looks for sideways scroll, script errors and a completed lesson.

## The lessons added on 2026-12-15

81 lessons: Python `data-01` to `data-07`, `flow-01` to `flow-07`, `coll-01` to `coll-09`; JavaScript `type-01` to `type-09`, `flow-01` to `flow-06`; Go `mem-01` to `mem-13`; C++ `mem-01` to `mem-11`; Java `ref-01` to `ref-11`, `cls-01` to `cls-10`.

Writer agents wrote them from the create-course skill and ran every program. A reviewer then re-ran the `cases.ts` results of the Python and JavaScript lessons, re-ran a sample of the Go, C++ and Java programs, and replaced the writers' file names in errors with `main.py`, `Main.java` and `main.cpp` after running the programs under those names. The Chrome check ran on all 81, and on C++ `bas-04` to `bas-12` and Java `bas-04` to `bas-11`: 196 page checks at 390 and 1440 pixels, no fault. Clips (visual code C) were left out.

New simulators in lesson folders: Python `coll-01/ListGrow`, `coll-04/DictSlots`; Go `mem-06/Growth`, `mem-10/Buffer`, `mem-13/Ring`. `DictSlots` and `Ring` were looked at by eye.

## What was not checked

- Nobody has looked at these drawings by eye: `ListGrow`, `Growth`, `Buffer`, `Pairs`, `Reach`, `Floats`, `Units`, and the C++ and Java simulators `Deduce`, `Flags`, `Cast` and `Circuit`. The automatic check does not judge their look.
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

- A trace that points to an object with no cells crashes `layout()` at build time. Give an empty object one cell, as in Python `coll-05`.
- Run checks of completion one page at a time: frames of the same site share `localStorage`.
- In MDX, write `cases={cases}`. The short form `{cases}` fails.
- In front matter, quote a value that contains `: ` or `#`.
- Inside the options of `<Ask>`, do not use `\'`. Use double quotes.
- Copy errors and output from a real run. Two claims that looked right were wrong when they were run.
- `pnpm build` succeeds only when the last line says how many pages were built. Read the log, not only its first lines.

## How to go on

1. Check the C++ and Java lessons named above in a browser at both widths: `pnpm build`, then `pnpm exec astro preview`.
2. Push `master` when you want it on GitHub. Local `master` is ahead of `origin/master`. Then close issues #13 to #16 as their checks are complete.
3. Write the lessons still listed in issues #17 to #21, until each course reaches the target. The rows are in each `outline.md`. Follow the [create-course skill](../../.claude/skills/create-course/SKILL.md).
4. Open decisions and later phases are in [TODO.md](../TODO.md).

## Handover, 2026-12-15 (afternoon): Rust sections 7 to 9

Power cut during the work. State:

- Done and checked: section 7 `err-01` to `err-08` (commit 8e66f6e, issue #22) and section 8 `gen-01` to `gen-19` (commit 0b9826d, issue #23). Every program ran with rustc 1.100.1; `pnpm test`, `pnpm verify:traces rust` and `pnpm build` passed; every page passed an in-browser check at 390 and 1440 (islands hydrate, one right answer per question, the last one completes, no sideways scroll).
- Written, NOT yet checked (issue #24): `lif-01` to `lif-07`. Their programs were run, but build, trace check and the browser check were not run after writing them.
- Not written: `lif-08` (higher-ranked bounds; programs were run: a fixed `'a` gives E0597 on `f(&text)`, `for<'a> Fn(&'a str) -> usize` works) and `lif-09`.
- New: a trace may set `panics: true` (src/lib/trace.ts); tools/verify-traces.mjs then expects exit code 101 and compares stdout only. Used by `err-01`.
- New simulators: `err-04/Chain`, `gen-02/Copies`, `lif-01/Regions`. Not yet looked at by eye: `Copies`, `Regions`.
- Also: the View all mind map is now a left-to-right CSS tree (commit 20057aa).

Update, same evening: `lif-08` and `lif-09` written; section 9 is checked. `pnpm test`, `pnpm lint:lessons`, `pnpm verify:traces rust` and `pnpm build` (276 pages) pass, and `lif-01` to `lif-09` passed the browser check at 390 and 1440. `Regions` was looked at by eye.

New guardrail: `pnpm lint:lessons [course]` (tools/lint-lessons.mjs) checks description length and uniqueness, one right answer per `<Ask>`, one `<Ask final>`, a `why` on every option, outline rows, the `{cases}` short form and forbidden words. It fixed 34 long descriptions and 15 forbidden words across all courses. Its 159 warnings (no "real run" line in old `cases.ts`, right answer always in one place) are left for later.

Browser check tip: the Chrome window ignores resizing here, so lessons are loaded in an iframe of 390 or 1440 pixels on a same-origin page. An `astro-island` has `display: contents`, so scroll to its first child to make a `client:visible` island hydrate.

## 2026-12-16: Rust section 10, and hosting

- Section 10 `fun-01` to `fun-10` (issue #25): every program ran with rustc 1.100.1. `fun-10` shows measured machine code (`rustc -C opt-level=3 --emit asm`), not a general claim. test, lint, trace check and build (286 pages) pass; all ten passed the browser check at 390 and 1440.
- Hosting moved from Cloudflare to GitHub Pages. `.github/workflows/deploy.yml` builds on every push to `master` and publishes `dist` at https://learn.aiyu.co.in. The domain was taken from `aiyu-ayaan/tty-desktop`, which now uses https://desktop.aiyu.co.in.

- Section 11 `ptr-01` to `ptr-11` (issue #26): checked the same way, all 22 page checks pass.
- Releases: the site is published only by a release, as in Domus. See [RELEASE.md](RELEASE.md). The first is `0.0.1-alpha.1`.

- Section 12 and the Rust board: issues #29 to #35 now exist for sections 13 to 19.

## 2026-12-16: Rust section 12

- Section 12 `tst-01` to `tst-08` (issue #27). An Opus planner made the plan; writer agents wrote the lessons and ran every program with rustc and cargo 1.100.1. Crates run: proptest 1.12.0, insta 1.49.0, criterion 0.8.2, tracing 0.1.45, tracing-subscriber 0.3.24, dhat 0.3.3, pprof 0.15.0, cargo-fuzz 0.13.2. Miri, AddressSanitizer and fuzzing ran on nightly 1.102.0 and are marked nightly only. `cargo flamegraph` cannot run on this computer (`perf_event_paranoid` is 4), so `tst-07` uses pprof and dhat and shows the refusal.
- `tst-08` uses one `unsafe` block before section 17 teaches it, and says so.
- New drawings: `tst-03/Where`, `tst-07/Flame`. Not yet looked at by eye.
- Checked: `pnpm test` 19 pass, `pnpm lint:lessons rust` 0 errors (the "every right answer is option 2" warning on `tst-08` was fixed), `pnpm verify:traces rust`, `pnpm build` (305 pages). In Chrome at 390 and 1440 pixels (iframe method above), all eight pages: every island hydrated, every button pressed, no sideways scroll, no script error.
- I re-ran by hand: the `tst-08` Miri error and the `10` after moving `drop(v)`, and the `tst-06` `fmt::init()` result with and without the `env-filter` feature. Both match the lessons.
- Not checked: the Opus review of the lessons was stopped before it finished, so the other programs and every `why` were not re-run by a second reader. Source links of the eight lessons were opened by the writers only. Traces and answers were not stepped through by hand. No learner has tested them.
- Clips: none of section 12 lists `C`.

## 2026-12-16: Rust section 13

- Section 13 `io-01` to `io-10` (issue #29). All programs ran with rustc 1.100.1 and cargo 1.100.1 (edition 2024). Crates run: `clap` 4.6.10 (`derive`) in `io-01`, `serde` 1.0.230 (`derive`) and `serde_json` 1.0.157 in `io-09`. `io-10` builds and runs a small grep Cargo package (3/3 unit tests passing, stdout/stderr/exit-code redirection tested).
- Second-reader verification: a dedicated verifier independently re-ran the programs, `Break it` errors, `Change it` edits, crate runs, and `io-10` minigrep project on rustc/cargo 1.100.1, and verified all 47 source URLs (45 unique) returned HTTP 200.
- New drawings and simulators (all five visually inspected by eye in headless Chrome screenshots at 1440px and 390px): `io-02/FileAccess.svelte`, `io-03/BufferSim.svelte`, `io-04/Streams.svelte`, `io-06/Pipes.svelte`, `io-09/SerdeFlow.svelte` (plus `io-07/cases.ts` with shared `Cases.svelte`).
- Checked: `pnpm test` (19 pass, 0 fail), `pnpm lint:lessons rust` (0 errors, 0 warnings on `io-01` to `io-10`, 52 pre-existing warnings elsewhere), `pnpm verify:traces rust` (all ok), `pnpm build` (`astro check` 0 errors / 0 warnings / 0 hints; 315 pages).
- Browser check: headless Google Chrome at 390 and 1440 pixels across all 10 lessons (`io-01` to `io-10`): 20/20 page checks passed, every `astro-island` hydrated, every interactive button and `<Ask>` option clicked, `<Ask final>` marked each lesson complete in `localStorage`, zero sideways scroll, zero console/runtime errors.
- Clips: none of section 13 lists `C` (`C` clips skipped).
- Not checked: no learner has tested them yet.

Next: section 14 `con-01` to `con-14` (issue #30).

## 2026-12-16: Rust section 14

- Section 14 `con-01` to `con-14` (issue #30). All programs ran with rustc 1.100.1 and cargo 1.100.1 (edition 2024). Crates and tools run: `rayon` 1.12.0 in `con-13`; `rustc` 1.102.0-nightly (2026-11-29) with `miri` 0.1.0 in `con-09` to contrast a safe race condition against an `unsafe` data race (explicitly noting that section 17 teaches `unsafe` and UB output is unreliable). `con-14` builds and runs a multithreaded web server (`ThreadPool`, `Worker`, `Drop` graceful shutdown) against loopback TCP requests.
- Second-reader verification: a dedicated verifier independently re-ran programs, `Break it` errors, `Change it` edits, Miri/rayon/loopback checks, `con-02` traces, and all 49 source URLs (HTTP 200), catching and verifying 3 fixes in `con-01`, `con-03`, and `con-04` before integration.
- New drawings and simulators (all nine visually inspected by eye in headless Chrome screenshots at 1440px and 390px): `con-01/Schedule.svelte`, `con-03/Channel.svelte`, `con-04/MutexSim.svelte`, `con-05/ArcSim.svelte`, `con-07/SendSync.svelte`, `con-08/Locks.svelte`, `con-10/Cas.svelte`, `con-11/Order.svelte`, `con-14/Pool.svelte` (plus `con-02/traces.ts` and `con-06`/`con-09`/`con-13` `cases.ts` with shared `Cases.svelte`).
- Checked: `pnpm test` (19 pass, 0 fail), `pnpm lint:lessons rust` (0 errors, 0 warnings on `con-01` to `con-14`, 52 pre-existing warnings elsewhere), `pnpm verify:traces rust` (all ok, including `con-02` `[move into spawn]` and `[thread::scope]`), `pnpm build` (`astro check` 0 errors / 0 warnings / 0 hints; 329 pages).
- Browser check: headless Google Chrome at 390 and 1440 pixels across all 14 lessons (`con-01` to `con-14`): 28/28 page checks passed, every `astro-island` hydrated, every interactive button/trace step and `<Ask>` option clicked, `<Ask final>` marked each lesson complete in `localStorage`, zero sideways scroll, zero console/runtime errors.
- Clips: `C` clips listed in `outline.md` for `con-01`, `con-03`, `con-08`, and `con-11` were skipped.
- Not checked: no learner has tested them yet.

Next: section 15 `asy-01` to `asy-16` (issue #31).

## 2026-12-16: Rust sections 15, 16 and 17 (Gemini swarm, finished in Claude Code)

- How it was made: a Gemini CLI swarm wrote the three sections in seven git worktrees under `~/.gemini/antigravity-cli/worktrees/` (branches `swarm-sec15-a`, `-b`, `swarm-sec16-a`, `-b`, `swarm-sec17-a`, `-b`, `-c`). It stopped at 01:48 on the Gemini "5-hour third-party usage limit" (HTTP 429), while its verifier agents were running. Two worktrees still held uncommitted lessons. Claude Code committed them as `wip(rust): add Macros lessons mac-01 to mac-05` and `wip(rust): add Unsafe lessons uns-07 to uns-12`, merged all seven branches into `master`, and ran the checks below. The branches touch only `courses/programming/rust/lessons/`. No merge conflicted.
- Section 15 `asy-01` to `asy-16` (issue #31), section 16 `mac-01` to `mac-09` (issue #32), section 17 `uns-01` to `uns-17` (issue #33). These are 42 lessons, and the IDs match `outline.md`. The writers ran the programs with rustc and cargo 1.100.1 (edition 2024). Crates: `tokio` 1.54.1 and 1.54.2 (the two halves of section 15 used different patch versions), `syn` 2.0.119, `quote` 1.0.47, `proc-macro2` 1.0.107. Miri 0.1.0 and other nightly-only parts (`uns-04`, `-06`, `-07`, `-08`, `-10`, `-16`, `-17`, `mac-09`) are marked nightly.
- New simulators and drawings: `asy-01/WaitSim`, `asy-03/PollSim`, `asy-04/StateMachineSim`, `asy-05/ExecutorSim`, `asy-11/CancelSim`, `asy-12/StarveSim`, `asy-14/IoModels`, `asy-15/ExecutorSim`, `mac-01/ExpandPipeline`, `mac-02/MatcherSim`, `mac-04/HygieneScope`, `mac-05/MuncherSim`, `mac-06/ProcMacroFlow`, `uns-01/UnsafeBoundary`, `uns-05/LayoutSim`, `uns-09/ContainerBlocks`, `uns-11/GlobalState`, `uns-12/AllocatorFlow`, `uns-13/FfiBorder`, `uns-14/ExportBoundary`, `uns-17/SyncSim`. There are also traces (`asy-06`, `uns-02`, `-07`, `-10`, `-16`) and `cases.ts` files with the shared `Cases.svelte`. I looked at all 21 components by eye in screenshots at 1440 and 390 pixels. Each reads clearly, and none overflows.
- Checked: `pnpm test` (0 fail). `pnpm lint:lessons rust`: 0 errors, and no warning on any of the 42 lessons (the 52 warnings are older, elsewhere). `pnpm verify:traces rust`: all ok. `pnpm build`: `astro check` 0 errors, 0 warnings, 0 hints, 371 pages.
- Browser check: headless Chrome through the DevTools protocol on `astro preview`, at 390 and 1440 pixels, for all 42 lessons. 84/84 page checks pass: every `astro-island` hydrated, every button in `main` clicked, `<Ask final>` marked each lesson complete in `localStorage`, no sideways scroll, no console or runtime error.
- Second reader (Claude Code), partial. A script compiled and ran every `rust` block that has `fn main` and no outside crate, and compared it with the `text` block after it. 18 matched. 20 `Break it` errors matched. Each of the 3 differences was the script's fault, and I checked each one by hand: `uns-03` (output stated in prose, matches), `uns-04` (UB program: debug `b = true`/`matched false`, release `b = false`/`matched true`, both match the lesson, and the lesson says UB output is not reliable), `uns-05` (the four-layout table, re-run, matches). I also re-ran by hand: the whole `asy-15` executor project with its blocks joined (output matches line for line), the `uns-11` `static_mut_refs` error (matches), the `asy-11` `tokio::select!` drop case (prints `dropped: slow_work` then `timer won`, as taught), and the claim in `uns-12` that `std::alloc::Allocator` is stable (`Global.allocate` and `Vec::with_capacity_in` compile and run on stable 1.100.1). All 162 unique source URLs return HTTP 200.
- Not checked: 22 blocks that need crates (most of section 15's tokio programs, the proc-macro crates of `mac-06` to `mac-08`), the C-linked FFI programs of `uns-13` and `uns-14`, and the nightly runs were not re-run by a second reader. The fragments that build on earlier blocks were not re-run either. No one read the `why` texts and mind maps line by line against the runs. Source pages were opened only to check that they load, not that each one supports its claim. Clips listed as `C` in `outline.md` (`asy-01`, `-04`, `-05`, `-06`, `mac-01`, `uns-05`) were not made. No learner has tested these lessons. The traces (`asy-06`, `uns-02`, `-07`, `-10`, `-16`) were not stepped through against their notes, Next and the arrow keys. `uns-12` says four times that `std::alloc::Allocator` was stabilised in 1.100.0. A run shows only that it is stable in 1.100.1, and none of its `sources` names the release, so that version number is unsourced.
- The Gemini CLI (`agy --dangerously-skip-permissions`) was still running after the stop, waiting for its quota to reset, with two `astro preview` servers from `swarm-sec14-*`. If it wakes, it can write again in these worktrees. Stop it before you trust `master`.
- The Gemini worktrees and `swarm-*` branches are still there. All their commits are now in `master`, so `git worktree remove` and `git branch -d` on them lose nothing.

Next: a second reader for the crate, FFI and nightly programs of sections 15 to 17, then section 18 (issue #34).

## 2026-12-16: Chrome quality check of Rust sections 15 to 17

- Done in real Chrome (Claude in Chrome) on `astro preview`. All 42 pages were read through the DOM, and four lessons were read in full as a learner: `asy-06`, `mac-02`, `uns-05` and `uns-13`.
- Passes: every lesson has the fixed headings in order, and the 6 lessons without one are `none` in the outline. Each has one `Predict` and one `<Ask final>`, every question has exactly one right answer, and no `why` is shorter than 40 characters. The two hits for banned words are fine: "Just as `Iterator`…" and a line of compiler output. The `asy-06` trace was stepped with Next, the arrow keys and End, and its "Pin on heap" variant matches its notes. In the Check, clicking a wrong answer shows "Not quite." with its `why`, and the right one completes the lesson and ticks the sidebar. I ran the `mac-02` Change it and the `double!` program: output matches, with no warnings. I built and ran the `uns-13` C library and Rust program: the output, the Break it error and the Change it output match exactly.
- Problem 1: the right answer is the longest option in 54 of 80 questions (68%), against 26 of 62 (42%) in sections 12 to 14. The right option is 1.3 times as long as the others (median). A learner can guess from length alone, and the guardrails forbid this. Fixed in 3ca744f (see below).
- Problem 2: the `mac-02` mind map says "Delimiters can be (), [] or {}", which the lesson never teaches. Fixed in 3ca744f.
- Not done: the Chrome window ignores resizing, so 390 px was not seen in real Chrome. The headless run of 84 pages covers it.

## 2026-12-16: AI shelf (coming soon)

- New home-page shelf `courses/ai/` with 7 planned courses and 362 lessons. None is written yet. Issues: tracking #36, one per course #37 to #43 (#44 was closed when the plan changed).
  - `ai-agents`: AI coding agents, tool-neutral (loop, context window, patterns, orchestration, trust). 5 sections, 32 lessons.
  - `claude-code`: every part of Claude Code, with 19 lessons on hooks covering every event in the hooks reference, plus permissions, settings, skills, subagents, MCP, plugins, parallel work, CI and the Agent SDK. 15 sections, 129 lessons.
  - `antigravity`: App, IDE and `agy` CLI, plans and artifacts, rules, skills, its six hook events, MCP, safety, browser, Orchestrator, `/boost`, `/swarm`, `/teamwork`, `/run-workflow`. 10 sections, 67 lessons.
  - `prompt-engineering`: 7 sections, 38 lessons. `claude-api`: 9 sections, 51 lessons, including Managed Agents. `mcp`: 6 sections, 25 lessons. `llm-basics` (How LLMs work): 6 sections, 20 lessons. The last one fits the site's "watch the memory" style best.
- Research: the outlines follow the page lists and headings of code.claude.com/docs (`llms.txt` and 44 pages read), antigravity.google/docs (49 pages read), platform.claude.com (`llms.txt` and the prompting best-practices page), and modelcontextprotocol.io (`llms.txt` and the 2025-11-25 specification). Every URL in a `course.yaml` returned HTTP 200. These products change fast: each lesson must re-check its page and run its commands before it is written.
- "Coming soon": no new field. It comes from 0 ready lessons and shows on the home card and the course page. It disappears when the first lesson exists. The shelf heading reads "AI". The home page's "b = a in each language" player shows only `programming` courses.
- Cover: all AI courses share `courses/ai/cover.ts`, the Python `b = a` list, read as two agents handed one context. `tools/verify-traces.mjs` runs Python for any course on the `ai` shelf.
- Checked: `pnpm test` 19 pass. `pnpm verify:traces` ok for all 7 covers. `pnpm lint:lessons` shows 0 errors and 0 warnings for each of the 7. `pnpm build`: 0 errors, 385 pages. In Chrome, the shelf shows 7 cards with "Coming soon", and the Claude Code page lists 15 sections.
- Folder names (slugs) are permanent once a lesson is written. Rename now if one is wrong.

Next: fix the two Rust problems above. Then write `ai-agents` section 0 or `llm-basics` section 0 first.

## 2026-12-16: Rust finished (two fixes, sections 18 and 19)

All runs used rustc and cargo 1.100.1 (edition 2024), nightly 1.102.0 (2026-11-29) where marked, Node 26.9.0 and Chrome 159. The counts in the table above were taken from the lesson folders on this date.

- Fixes for sections 15 to 17 (commit 3ca744f). Option texts in 29 lessons were rewritten. The right answer is now the longest option in 18 of 80 questions and the shortest in 20 of 80. A first pass went too far (longest in 1 of 80, which is a cue the other way), so 18 original options were restored. The `mac-02` map point now reads "The left side matches, the right side writes code". Text only, so no new browser check.
- Section 18 `adv-01` to `adv-12` (commit 9a15d48, issue #34). Every program, error and Break it was run. Nightly-only output (`adv-07` expanded code and HIR, `adv-11` `try_blocks`) is marked. `adv-06` built a real `no_std` Linux binary. `adv-08` timings are from this computer and are labelled as such. Checks: lint 0 errors, test 19 pass, traces ok, build 399 pages, headless Chrome 24/24 at 390 and 1440, all 48 source links and anchors open.
- Section 19 `cap-01` to `cap-07` (commit 901025d, issue #35). The outline rows were renamed to "Project: ..." so they use the project template. Each project was built and run; its tests pass:
  - `cap-01` task manager: std only, 3 tests.
  - `cap-02` notes API: axum 0.8.9, sqlx 0.9.1 (sqlite), tokio 1.54.2. Real curl output and logs, 3 tests.
  - `cap-03` word count in WebAssembly: wasm-bindgen 0.2.130. Run in Node and in headless Chrome; the file:// CORS error is shown.
  - `cap-04` traffic light: `no_std`, embedded-hal 1.0.0, simulated pins, 4 tests. New component `Board.svelte` shows the 11 timelines the simulator printed. No real board was used.
  - `cap-05` key-value store: append-only log, index, compaction, `Arc<Mutex>`, 4 tests. Writing the Check exposed a real bug (a cut last line was read as a key); `open` now cuts it off, and a test covers it.
  - `cap-06` calculator interpreter: lexer, precedence climbing, evaluator.
  - `cap-07` release engineering: Android aarch64 build with the NDK 28.2 linker (`file` output shown; not run on a phone). The Windows build fails for lack of mingw, and the lesson shows that error. Binary sizes for each profile setting. `cargo fmt --check`, clippy and test run locally; the GitHub workflow itself was not run.
  - Checks: lint 0 errors (52 older warnings elsewhere), test 19 pass, traces ok, build 434 pages, headless Chrome 14/14 at 390 and 1440, all 33 source links open. The `cap-04` board was looked at in screenshots at both widths. Right answer longest in 2 of 7.
- Not done: no learner has used sections 18 and 19. The C clip planned for `adv-07` was not made. Commits are not pushed, so #34 and #35 stay open until they are.

Next: push, so #34 and #35 close. Then write `ai-agents` section 0 or `llm-basics` section 0.

## 2026-12-16: AI shelf, `llm-basics` sections 0 to 2 (10 lessons)

- Written: `tok-01` to `tok-03`, `emb-01` to `emb-03`, `arch-01` to `arch-04` (How LLMs work). One commit per section, issue #43 stays open (sections 3 to 5 are not written).
- Runs: Python 3.14.6. `tok-03` used `tiktoken` 0.14.0 (`cl100k_base`), NumPy 2.4.6 for `arch-03`. Everything else is standard library. Vectors, keys and values in `emb-*` and `arch-02` are made up by hand and say so in each lesson. `arch-01` is a word-pair counter, not a neural model, and says so.
- Simulators and drawings: `tok-02/BpeSim` (data from a real run in `merges.ts`), `emb-02/CosineSim`, `arch-01/NextSim` (data in `next.ts`), `arch-03/LayerStack`. Traces: `tok-01`, `emb-01`, `arch-02`, `arch-04`.
- Checked: `pnpm test` 19 pass. `pnpm lint:lessons llm-basics` 0 errors, 0 warnings. `pnpm verify:traces llm-basics` all ok. `pnpm build` 671 pages. Screenshots of all 10 lessons at 390 and 1440 pixels in headless Chrome (read: tok-01, tok-02 at 390, emb-01, emb-02, arch-01, arch-03, arch-04). Tracebacks were copied from runs. Facts from the Attention paper (N = 6, d_model = 512, softmax over scaled dot products, masking) were checked against its PDF text.
- Not checked: no click-through of the simulators or the Ask components in a real browser (only static screenshots). Source links were not each opened by hand, only the glossary, token counting, embeddings, prompt caching, tiktoken and Hugging Face pages were fetched. `tok-03` counts are for an OpenAI encoding, not a Claude tokenizer (the lesson says so). No learner has used these lessons. No clips were made (`C` is not used in these sections).
- Not started: sections 0 to 2 of `ai-agents` (19 lessons), `claude-code` (21), `antigravity` (21), `prompt-engineering` (17), `claude-api` (23, needs an API key, none was set), `mcp` (13).

Next: sections 0 to 2 of the other six AI courses, or `llm-basics` section 3 (`gen-01` to `gen-04`).

## 2026-12-16: AI shelf, `llm-basics` sections 3 and 4, `claude-code` sections 0 to 2

- `llm-basics`: sections 3 and 4 are written and committed (`gen-01` to `gen-04`, `trn-01` to `trn-03`). Section 5 (`lim-01` to `lim-03`) is not written; its three folders are empty. Issue #43 stays open.
- `claude-code` (issue #38): all 21 lessons of sections 0 to 2 are written, one commit per section: `start-01` to `start-05`, `use-01` to `use-08`, `mem-01` to `mem-08`.
- Real runs, Claude Code 2.1.348: `claude --version`, the unknown-option and invalid-value errors, `claude --help`, headless `claude -p` runs that edited a small repository (`start-03`, `start-05`, `use-08`, with `git diff` and test output pasted), and `python3 -m json.tool` on the JSON examples (`use-03`, `use-07`, `mem-05`). The `haiku` model was used for the headless runs. In `use-08` one paragraph of Claude's answer, about an approval step of this machine's hooks, was cut.
- Sourced from the documentation only, not run: everything interactive (shortcuts, `/diff`, `/rewind`, `/btw`, `/context`, Vim mode, tmux, notifications) and all of section 2 except the line counts in `mem-08`. A try to show CLAUDE.md, import and AGENTS.md loading with headless runs gave results that disagree with the memory page (the project CLAUDE.md was not listed by `/context`, and Claude can also read files with its own tools), so none of it was used as evidence. Worth redoing in an interactive session.
- Token numbers in `mem-01`, `mem-06` and `mem-07` are the illustrative numbers of the context window page, and the lessons say so. `mem-07/CacheSim` uses made-up block sizes for the same reason.
- Checked: `pnpm test` 19 pass, `pnpm lint:lessons claude-code` 0 errors 0 warnings, `pnpm verify:traces claude-code` ok, `pnpm build` 732 pages. Screenshots at 390 pixels of `start-01`, `start-04`, `use-03`, `use-08`, `mem-01`, `mem-02`, `mem-07`, and at 1440 of `start-04` and `mem-07`.
- Not checked: no click-through of the simulators or Ask components in a real browser, source links not opened one by one, no learner has used these lessons.
- Not started: sections 0 to 2 of `ai-agents` (19), `antigravity` (21), `prompt-engineering` (17), `claude-api` (23, no API key), `mcp` (13).

Next: `llm-basics` section 5, then the other AI courses.

## 2026-12-17: `claude-code` section 3 (sessions), handover

- Written and committed (3a70d2b): `ses-01` to `ses-04`. Runs with Claude Code 2.1.348 and `claude -p`: `--name`, `--continue`, `--resume <name>`, the two not-found errors, the transcript folder name and `--no-session-persistence`. `ses-03` trace is a two-number model of `/rewind` (Python 3.14.6, `verify:traces` ok). `ses-02` has the new drawing `BranchDiagram.svelte`.
- Checked: `pnpm lint:lessons claude-code` 0 errors, `pnpm build` 785 pages, `pnpm verify:traces claude-code` ok. `pnpm test` was run before the last fixes and not read to the end again.
- Not checked: the four pages were not looked at at 390 and 1440 pixels. The picker, `/branch`, `/rewind`, `/export` and `claude purge` are from the documentation, not run. Source links not opened one by one.
- Not started: sections 4 to 14 of `claude-code` (`perm-*`, `set-*`, `skl-*`, hooks, subagents, MCP, plugins, parallel, CI, beyond the terminal, Agent SDK). 104 lessons. Issue #38 stays open.

Next: section 4 (`perm-01` to `perm-10`). Fetch each docs page first, run what `claude -p` can run, and commit one section at a time.

## 2026-12-17: `claude-code` sections 4 to 14 (partly written), handover

Written and committed, one commit per section. All use Claude Code 2.1.348 or 2.1.349. None was looked at at 390 and 1440 pixels, and no source link was opened one by one.

| Section | Lessons | State |
| --- | --- | --- |
| 3 Sessions | `ses-01` to `ses-04` | done |
| 4 Permissions | `perm-01` to `perm-10` | done, written by hand; runs with `--settings` and `dontAsk`/`plan` |
| 5 Settings | `set-01` to `set-04` | partial (wip commit); `set-05` to `set-07` not written |
| 6 Skills | `skl-01` to `skl-08` | not started |
| 7 Hooks | `hook-01` to `hook-05` | partial (wip commit); `hook-06` to `hook-19` not written |
| 8 Subagents | `sub-01` to `sub-09` | done by a subagent, not reviewed line by line |
| 9 MCP | `mcp-01` to `mcp-06` | partial; `mcp-07` to `mcp-09` not written |
| 10 Plugins | `plg-01` to `plg-07` | done by a subagent that was stopped before it wrote its notes; not reviewed |
| 11 Parallel | `par-01` to `par-10` | done by a subagent, not reviewed line by line |
| 12 Automation | `auto-01` to `auto-05` | partial; `auto-06` to `auto-09` not written |
| 13 Beyond the terminal | `ext-01` to `ext-05` | done, docs-only except `claude --help` |
| 14 Agent SDK | `sdk-01` | partial; `sdk-02` to `sdk-11` not written |

- Left to write: 46 lessons (`set-05`..`set-07`, `skl-*`, `hook-06`..`hook-19`, `mcp-07`..`mcp-09`, `auto-06`..`auto-09`, `sdk-02`..`sdk-11`). Their folders exist and are empty.
- Problems found in subagent output and fixed: descriptions over 110 characters, unquoted colons in front matter, `\"` inside `ask="..."` (MDX has no backslash escapes; the same bug was in three Go lessons, fixed in c44fa90), words the lint forbids.
- Checked: `pnpm lint:lessons claude-code` 0 errors 0 warnings, `pnpm test` 19 pass, `pnpm build` 988 pages, `pnpm verify:traces claude-code` ok.
- Docs-only (stated in each lesson): anything interactive, auto mode, the sandbox, agent view and teams, IDE and desktop.
- Issue #38 stays open.

Next: write the 46 lessons one section at a time. Do not use parallel subagents again without a limit: they reached the usage limit before they finished.
