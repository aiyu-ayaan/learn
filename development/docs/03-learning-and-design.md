# Learning design, animation and interface

Status: built. The design of phase 0 was replaced on 2026-12-14, after the owner rejected it.

## Lesson template

A lesson teaches one idea in 5 to 10 minutes. The order matters, because predicting before seeing is what makes a visual useful.

1. **Problem.** One situation where the idea is needed.
2. **Code.** The smallest real example, already highlighted.
3. **Predict.** "What happens on line 4?" The learner answers first.
4. **Watch it run.** Drawing, trace or simulator.
5. **Rule.** The idea in one or two sentences.
6. **Break it.** A version that fails, with the real compiler error explained.
7. **Change it.** A small edit to try. A Run button comes later.
8. **Check.** Two or three questions or one exercise. Passing completes the lesson.
9. **Mind map and links.** The ideas in one picture, official sources, next lesson.

Projects replace steps 3 to 6 with checkpoints.

### Types of check

| Type | Example |
| --- | --- |
| Predict output | What does this print? |
| Compiles or not | And which line fails? |
| Click the line | Where is this value dropped? |
| Order | Put the lines in a working order |
| Draw memory | Connect each variable to its value |
| Fix the code | Run until the tests pass |

A wrong answer explains why that belief is wrong. Missed checks return after later lessons as short reviews.

### Example: `own-03`, Move

- **Problem.** Two variables own one heap buffer. Who frees it?
- **Code.** `let s1 = String::from("hi"); let s2 = s1; println!("{s1}");`
- **Predict.** Is `"hi"` copied in memory? Yes, no, or only sometimes.
- **Watch.** The buffer stays still. Pointer, length and capacity are copied to `s2`, and `s1` becomes an empty outline.
- **Rule.** Assigning a `String` moves ownership. The old name can no longer be used.
- **Break it.** The real `E0382` message, its spans linked to the picture.
- **Change it.** Make it compile in two ways: `&s1` and `s1.clone()`. Switches show the memory for each.
- **Check.** Click the line where the buffer is freed.

## Four kinds of visual

| Kind | Made with | Use when |
| --- | --- | --- |
| Drawing | SVG in Svelte | The idea is a structure: module tree, vtable, layout |
| Trace | Trace player | The idea is a change over time in real code |
| Simulator | Svelte | The idea is a rule with inputs: overflow, hashing, deadlock |
| Clip | HyperFrames | The idea is a story that needs pacing: why the heap exists |

Use the first kind that is enough. A clip costs the most to make and teaches the least alone, so it opens a topic or sums it up.

**Clip rules.** 20 to 60 seconds, one idea, no voice at first, on-screen text, works without sound. Same shapes and colours as the traces of that course. Each has a poster, a transcript and a source project in `clips/`. Never plays by itself. Follow the `/hyperframes` workflow: one paused timeline, no randomness, `npx hyperframes check` before rendering.

**First clips to make:** the stack and heap (`fnd-04`, `fnd-05`), move (`own-03`), `Vec` growth (`own-08`, `col-01`).

## Trace player

```text
┌ Code ─────────────────────┬ Memory ─────────────────────────────┐
│ 1  fn main() {            │  Stack              Heap            │
│ 2    let s1 = String...   │  ┌ main ────────┐                   │
│ 3 ▸  let s2 = s1;         │  │ s1  (moved)  │   ┌───┬───┐       │
│ 4    println!("{s2}");    │  │ s2  ptr ─────┼──►│ h │ i │       │
│ 5  }                      │  │     len 2    │   └───┴───┘       │
│                           │  │     cap 2    │                   │
│                           │  └──────────────┘                   │
├───────────────────────────┴─────────────────────────────────────┤
│ s1 gave its value to s2. The text itself did not move.          │
│ [Back] [Next] [Play]   ●──●──◉──○──○   Step 3 of 5              │
│ Try: (•) let s2 = s1   ( ) &s1   ( ) s1.clone()                 │
└─────────────────────────────────────────────────────────────────┘
```

- Arrow keys step, Home and End jump, Space plays.
- Hovering a variable highlights its value, and the other way round.
- On a phone, code sits above memory and the controls stay at the bottom.
- Each step has one sentence of explanation, announced to screen readers.
- With reduced motion, steps change at once and changed items get an outline.

## Visual idea: a shelf of covers

Each course has one strong colour. The site itself is neutral grey, so colour always says which course you are in. The cover of a course shows what `b = a` does to memory in that language. The picture comes from a real trace, so six languages give six different covers.

Memory is a grid, and one square is one byte. Values are white paper on that grid, and they are the brightest thing on the page. The grid takes a dark tint of the course colour.

| Concept | Drawn as | Motion |
| --- | --- | --- |
| Value | White card, width follows its size in bytes | Placed on the grid |
| Owner | Yellow tab on the card, yellow arrow | Moves to the new owner |
| Moved or dropped variable | Dashed empty outline | Fades to the outline |
| Shared reference | Blue dotted arrow and cover | Fades in |
| Mutable reference | Pink solid arrow and cover | Fades in |
| Copy | A second card | Slides out of the first |
| Freed memory | Dashed outline, marked "freed" | Card lifts away |
| Stack frame | Dark sheet | Added to or taken from the pile |

Colour is never the only signal. Each state also has a shape and a text label.

### Colours

| Name | Value | Use |
| --- | --- | --- |
| Page | `#1d1e22` | Background |
| Panel | `#282a30` | Answers, sidebar, player controls |
| Raised | `#34363e` | Hover, current lesson, inline code |
| Ink | `#f4f4f2` | Text, main button |
| Soft | `#bcbec8` | Secondary text |
| Good | `#6fd69a` | Completed, always with a tick |
| Focus | `#8cbcff` | Keyboard focus |

Course colours are in each `course.yaml`: Rust `#c2410c`, Python `#1f5fa8`, JavaScript `#f2c522` with dark text, Go `#0b7285`, C++ `#5140a8`, Java `#a3263f`. A new colour needs a contrast of 4.5 with its text. Yellow, blue and pink mean ownership and borrowing inside a trace.

### Type

Mona Sans for text. Headings use its wide cut. Atkinson Hyperlegible Mono for code, because it keeps `0` and `O`, or `1`, `l` and `I`, apart. Ligatures are off, so beginners see the characters they must type.

### Pages

- **Home:** the shelf of covers, then the same four lines in every language, in one player.
- **Course:** a band in the course colour, a card with the start button, outcomes, and the outline in sections that open and close.
- **Lesson:** text on the left, course content on the right, progress at the top, next lesson at the end.
- **Mind map:** the course in one picture, then one map for each section. "View all" shows every lesson in one tree that the reader can zoom and move. Every lesson also ends with a small map.

### Avoid

Ratings, learner numbers and certificates that are not real. Grids of identical cards. Labels in capitals. Gradients and glow. Motion that nobody started.

## Accessibility

Required from the first lesson:

- Everything works with a keyboard, with visible focus.
- Motion respects the system setting, and nothing plays by itself.
- Pages change without a reload. The course list beside a lesson keeps its place and its open sections.
- A loading bar and the outline of a page appear only when the next page takes longer than 180 ms.
- Every visual has a text form. A trace is also available as a step-by-step table.
- Clips have transcripts, and captions if they ever have voice.
- WCAG 2.2 AA contrast.

## Writing style

- Short sentences and common words. Define a term at first use and keep using that term.
- Explain what happens in memory before naming the rule.
- No "just", "simply" or "obviously".
- Compiler errors are help, not failure.
- Say early that cloning is acceptable while learning.
