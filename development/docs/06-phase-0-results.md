# Phase 0 results

Run on 2026-12-14. Each experiment answers one question from [TODO.md](../TODO.md).

## Can Aquascope record our lessons?

**Yes, with gaps.** It recorded all 15 test snippets. 12 can be used as they are. The target was 10, so traces will be recorded where possible.

| Result | Snippets |
| --- | --- |
| Complete | `fnd-04`, `fnd-05`, `bas-09`, `own-01`, `own-03`, `own-04`, `own-05`, `own-07`, `own-08`, `own-12`, `typ-01`, `typ-06` |
| Steps missing | `bas-02`, `own-02` (an inner block is one step), `bas-17` (a whole `for` loop is one step) |

`own-08` does not compile in normal Rust. Aquascope still ran it and reported the use after free, which is what the lesson needs to show.

`own-02` matters most. Its inner `String` is never in a recorded step, so the drop at the inner brace, which is the whole lesson, cannot be seen. It is a phase 1 pilot, so plan a hand-written trace for it.

What the converter in `xtask` must handle:

- **Blocks and loops** give no inner steps. These lessons need hand-written traces, or snippets that put the block in a function.
- **Freed memory** disappears. It has to be found by comparing a step with the one before.
- **Reallocation** keeps the same heap number. It shows only as a larger `cap` or a dangling old pointer.
- **Unused capacity** is not in the heap data. Use `cap` minus `len`.
- **Library types** appear in full, such as `String { vec: Vec { buf: RawVec ...`. The converter must reduce them to `ptr`, `len` and `cap`.
- **Program output** is not recorded. Take it from a normal run.
- **Type names** of variables are missing for numbers and references.

Traces are 1.5 to 16 KB of JSON before compression, against a budget of 30 KB compressed.

Run it again with `docker build -t learn-aquascope tools/aquascope`, then `tools/aquascope/record.sh <folder>`. The container has no network while recording. It uses `nightly-2026-05-01`, fixed by Aquascope, so newer syntax may fail.

## Does the trace work in Svelte, on desktop and phone?

**Yes.** `own-03` runs at 2560 and 390 pixels wide, with three variants of line 3.

- One grid square is one byte. A `String` is three rows of 8, so its size can be seen.
- Buttons, slider, arrow keys, Home and End work. With reduced motion, no animation runs.
- JavaScript for the lesson was about 26 KB compressed, against a budget of 50 KB.
- Code is coloured by weight only, because yellow, blue and pink already mean ownership and borrowing. Shiki is not needed for this.

Not tested: a screen reader, a real phone, Firefox and Safari.

## What does a HyperFrames clip cost?

`clips/own-03-move` is 30 seconds at 1920 x 1080.

| Measure | Result |
| --- | --- |
| Render time | 22 seconds |
| File size | 863 KB, budget 3 MB |
| Rendered with | Installed Chrome, through `HYPERFRAMES_BROWSER_PATH` |

The clip shows two owners freeing the same text. The trace player cannot show that, because that program never runs. This is a good test for a clip: make one only when the trace cannot show the idea.

## Visual direction

The first version was light. The owner asked for a dark theme and clearer sections, so both changed. See [03-learning-and-design.md](03-learning-and-design.md). Approval of the current version is still open.

## Rust Playground

The maintainers have not been asked yet. Proposed message:

> We are building a free website that teaches Rust. Lessons would send a learner's code to the Playground's execute endpoint only when they press Run, with no automatic requests. Is this use welcome, and is there a request limit we should respect? Each lesson also works without it.
