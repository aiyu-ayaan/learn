# Learning design, animation and interface

Status: built as real pages in phase 0. Approval of the visual direction is still open.

## Lesson template

A lesson teaches one idea in 5 to 10 minutes. The order matters, because predicting before seeing is what makes a visual useful.

1. **Problem.** One situation where the idea is needed.
2. **Code.** The smallest real example, already highlighted.
3. **Predict.** "What happens on line 4?" The learner answers first.
4. **Watch it run.** Drawing, trace or simulator.
5. **Rule.** The idea in one or two sentences.
6. **Break it.** A version that fails, with the real compiler error explained.
7. **Change it.** A small edit with a Run button.
8. **Check.** Two or three questions or one exercise. Passing completes the lesson.
9. **Links.** Book, Reference, next lesson.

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

**Clip rules.** 20 to 60 seconds, one idea, no voice at first, on-screen text, works without sound. Same shapes and colours as the traces. Each has a poster, a transcript and a source project in `clips/`. Never plays by itself. Follow the `/hyperframes` workflow: one paused timeline, no randomness, `npx hyperframes check` before rendering.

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

## Visual idea: paper on a cutting mat

Memory is a real surface, and values are pieces of paper on it. The mat's grid is the address grid. This gives each ownership rule a physical meaning, and the same objects appear in drawings, traces and clips.

| Concept | Drawn as | Motion |
| --- | --- | --- |
| Heap memory | Green cutting mat with a printed grid | None |
| Value | White paper card, width follows its size in bytes | Placed on the mat |
| Owner | Yellow tab stuck to the card | Tab lifts and sticks to the new owner |
| Moved-from variable | Dashed empty outline | Fades to the outline |
| Shared borrow `&T` | Blue tracing paper over the card. Several can stack | Slides on, slides off |
| Mutable borrow `&mut T` | Single pink clip. Nothing else fits | Clips on, clips off |
| Clone | A second card cut to match | Copy separates |
| Drop | Card removed, cut marks remain | Lifts away |
| Stack frame | Sheet on a pile | Added to or taken from the top |
| Reallocation | Card redrawn larger in a new place | Old place keeps cut marks |

Colour is never the only signal. Owner is a tab, shared is a dotted edge, and mutable is a clip, each with a text label.

### Colours

The site is dark. Values in memory stay white paper, so they are the brightest thing on the page.

| Name | Value | Use | Contrast |
| --- | --- | --- | --- |
| Page | `#0F1B20` | Page background | |
| Panel | `#17272E` | Sections, header, footer | |
| Raised | `#223841` | Current line, answer buttons | |
| Ink | `#E8EFED` | Text | 15.0 on Page, 13.2 on Panel |
| Soft ink | `#A9BABB` | Secondary text | 7.6 on Panel |
| Link | `#A9CBFF` | Links and focus | 9.3 on Panel |
| Mat | `#1E4F49` | Heap memory only | 9.3 with white |
| Sheet | `#10292B` | Stack frames | 7.6 with Soft ink |
| Paper | `#F6F8F7` | Values | 14.9 with `#14242B` text |
| Owner yellow | `#F5C431` | Ownership | 5.6 on Mat, 9.3 on Sheet |
| Shared blue | `#2860B8`, on the mat `#A9CBFF` | `&T` | |
| Mutable pink | `#C42A66`, on the mat `#FFB0CC` | `&mut T` | |

The yellow tab has a dark outline where it meets white paper. These ratios were calculated. There is no light theme.

Yellow and pink always mean ownership and borrowing. They are not used for decoration. Green and red are not the only marks for right and wrong answers.

### Sections

- **Lesson:** each step of the template is its own panel with a heading. A list of the steps stays in view on wide screens.
- **Home and course map:** full-width bands that alternate between Page and Panel.

### Type

Atkinson Hyperlegible Next for text and headings, and Atkinson Hyperlegible Mono for code. They were designed to keep similar characters apart, such as `0` and `O`, or `1`, `l` and `I`, which matters when reading code. Both use the open SIL licence and can be self-hosted.

Body text 18 px, line height 1.6, at most 70 characters per line. Code 16 px. Turn code ligatures off, so beginners see the characters they must type.

### Layout

```text
┌────────────────────────────────────────────────────────────┐
│ Rust   Course map   Search                        Settings │
├──────────────┬─────────────────────────────────────────────┤
│ Ownership    │  Move                                       │
│ ✓ String     │  Two variables, one piece of heap memory.   │
│ ✓ One owner  │                                             │
│ ▸ Move       │  Text column, 70 characters                 │
│   Copy, Clone│                                             │
│   Functions  │  ┌ Trace player, wider than the text ─────┐ │
│              │  └────────────────────────────────────────┘ │
└──────────────┴─────────────────────────────────────────────┘
```

- **Home page:** opens with a working trace of a move, ready to step. No marketing section before it.
- **Course map:** units in order with progress, and the next lesson marked.
- **Lessons:** text aligned left. The mat appears only where memory is shown, so it stays special.

### Review against common design habits

- A first idea of rust orange on cream was dropped, because it is the obvious choice for Rust and a very common look.
- The page is dark by the owner's choice. It uses deep blue-green, not black, and has no neon accent.
- Rounded card grids are avoided. Here, a card always means a value in memory.
- The risk is the paper style becoming decoration. Keep texture off and shadows minimal, and use the objects only for their meaning.

## Accessibility

Required from the first lesson:

- Everything works with a keyboard, with visible focus.
- Motion respects the system setting, and nothing plays by itself.
- Every visual has a text form. A trace is also available as a step-by-step table.
- Clips have transcripts, and captions if they ever have voice.
- WCAG 2.2 AA contrast.

## Writing style

- Short sentences and common words. Define a term at first use and keep using that term.
- Explain what happens in memory before naming the rule.
- No "just", "simply" or "obviously".
- Compiler errors are help, not failure.
- Say early that cloning is acceptable while learning.
