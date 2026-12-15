---
name: create-course
description: Use when adding or editing anything under courses/ in the Learn site: a new course for a language, a section, a lesson, a memory trace, a simulator, a mind map or a lesson clip. Defines the folder pattern, the order of steps in a lesson, the writing style and the checks that must pass.
---

# Create a course or a lesson

The learner predicts first, then watches what happens in memory. Every picture comes from a program that really ran. Keep both rules, and the courses stay consistent.

The build enforces the structure. If this file and the build disagree, the build is right: see `src/content.config.ts` (fields), `src/lib/outline.ts` (outline) and `src/lib/template.ts` (lesson steps).

## Folder pattern

```text
courses/<category>/<course>/
├── course.yaml
├── outline.md
├── cover.ts
└── lessons/<lesson ID>/
    ├── lesson.mdx
    ├── traces.ts        when the lesson has a trace
    └── <Name>.svelte    when the lesson has a simulator or a drawing
```

- `<category>` is a shelf on the home page, such as `programming`.
- `<course>` is the URL and the key of saved progress. Use lowercase letters, digits and hyphens. Never rename it.
- Good examples to copy: `courses/programming/rust/lessons/own-03` (trace), `fnd-02` (simulator), `fnd-07` (drawing), `courses/programming/python/lessons/name-02` (trace with a copy variant and a clip).

## New course

1. **`course.yaml`.** Copy one from another course. Choose a colour that no other course has, with a contrast of at least 4.5 against its text (`ink: light` is white, `ink: dark` is `#17181b`). Write 4 to 8 outcomes. Each one starts with a verb and can be observed: "Find a data race", not "Understand threads".
2. **`cover.ts`.** A trace of four lines: make `a`, assign `b`, change `b`, print. For a language where `b = a` shares one object, use `aliased()` from `src/lib/trace.ts`. Otherwise write the steps, as in `cpp/cover.ts`.
3. **`tools/verify-traces.mjs`.** Add how to run the language.
4. **`outline.md`.** Plan the whole course before you write a lesson. Read the official documentation first, and check that each of its chapters has a place.
   - Sections are `## <number>. <title>`, from 0, without gaps. Then one sentence, then the table.
   - Lesson IDs are `<prefix>-<two digits>`. They are permanent: never reuse or renumber one. New lessons take the next free number, also when they stand earlier in the table.
   - One lesson is one idea, 5 to 10 minutes.
   - Put the memory model of the language early, in sections 1 to 3. That is what this site teaches best.
   - End most sections with a lesson named `Project: ...`.
   - Visual codes: `T` trace, `S` simulator, `D` drawing, `C` clip, or `none`. Use the first one that is enough. `none` is a good answer when a picture adds nothing.
5. **First lesson.** Write the one that explains the cover, then go on in the order of the outline.

## New lesson

1. Find its row in `outline.md`. Add the row first if it is missing.
2. Write the programs and **run them** with the current stable version. Copy real output and real errors. You may cut lines from an error, and shorten a path to the file name. Never write an error from memory.
3. Write `traces.ts` or the simulator.
4. Write `lesson.mdx`.
5. Run the checks below.

### Steps

The headings are fixed, and so is their order. Extra `##` headings may stand between them.

| Heading | Content |
| --- | --- |
| `## Problem` | A situation that needs the idea, with the smallest code. Not a definition |
| `## Predict` | One `<Ask>`, before any explanation |
| `## Watch it run` | The trace, simulator or drawing. Left out when the visual code is `none` |
| `## The rule` | One `<Rule>` with one or two sentences |
| `## Break it` | A version that fails, with the real error, and how to read it |
| `## Change it` | A small edit to try, with the result to expect |
| `## Check` | One `<Ask final>`. A right answer completes the lesson |

A `Project:` lesson needs only `## Problem` and `## Check`. Put its checkpoints between them, one `##` heading each.

The mind map, the sources and the links to other lessons are added by the page.

### Front matter

```yaml
title: Move                       # no Markdown. The page adds the course name
question: Two variables, one piece of heap memory. Who frees it?
description: What the lesson teaches, in 60 to 110 characters, with the words people search for. Unique on the site.
map:                              # 2 to 6 ideas, 1 to 4 short points each
  - idea: What is copied
    points: ["The 24 bytes: `ptr`, `len`, `cap`"]
sources:                          # official documentation. Open each link once
  - { title: What is ownership? (The Rust book), url: "https://..." }
```

The map is what a learner should still know next week. Use the words of the lesson, and add nothing new.

### Components

These need no import in a lesson:

```mdx
<Ask ask="After line 3, have the letters been copied?" options={[
  { text: 'Yes', why: 'Why someone believes this, and what is true.' },
  { text: 'No', right: true, why: 'The reason.' },
]} />

<Trace traces={traces} name="Move, borrow and clone" choose="Change line 3" focus={2} />
<Rule>One or two sentences.</Rule>
<Clip name="own-03-move" length="30 seconds">The captions of the clip, as text.</Clip>
```

- `<Ask>` has exactly one right answer. Each wrong answer is something a learner really believes, and `why` explains why it is wrong. Do not give every right answer the same position. Add `code` when the options are lines of a program.
- `focus` is the step to show when the learner chooses another trace. Count from 0.
- Import `traces` and simulators at the top of the file. A simulator needs `client:visible`.
- Use a `text` code block for compiler and program output.

### Traces

The format is in `src/lib/trace.ts`. Rust lessons build their steps with the helpers in `courses/programming/rust/memory.ts`. Read `rust/lessons/own-03/traces.ts` before you write one.

- `source` must be a program that runs. `pnpm verify:traces` runs it and compares its output with the `output` of the last step. Loose lines are put in a main function.
- Each step holds the full state. Keep the `id` of a variable or an allocation the same between steps, so the player can move it.
- `note` is one sentence that says what happened on this line. Screen readers read it too.
- `via`: `owner` for a pointer that must free its target, `shared` for other references, `mut` for an exclusive reference.
- `copiedFrom` makes a card slide out of its source. Use it only in the step where the copy happens.
- `caveat` says honestly what the picture leaves out. It starts with "One square is one byte." when that is true.
- At most 3 variants, and about 9 steps each.

### Simulators and drawings

- One Svelte 5 file in the lesson folder. Use the `board`, `paper`, `row` and `say` classes from `src/styles/global.css`.
- It answers one question, and every control changes something the learner can see.
- Reuse before you write: `courses/programming/Ints.svelte` (integer overflow), `Sizes.svelte` (bytes of a type), and `names.ts` (trace helpers for variables that hold references).
- For "choose a case, see its code and result", use `courses/programming/Cases.svelte` with a `cases.ts` in the lesson folder, as in `mod-05`. In MDX, write `cases={cases}`: the short form `{cases}` does not compile.
- White `paper` is for values in memory. Nothing else uses it.
- Use real buttons with `aria-pressed`, and `aria-live="polite"` on the text that changes. No drag without a button that does the same. Nothing moves by itself.

### Clips

Make a clip only for a story that a trace cannot show. Use the `hyperframes` skill, and copy `clips/stack-and-heap`.

- 20 to 60 seconds, one idea, silent, text on screen, 1920 x 1080. Same shapes as the traces, with the colours of the course.
- `npx hyperframes check` must pass. Look at frames before you finish.
- Put `<name>.mp4` (under 3 MB) and a poster `<name>.webp` in `public/clips/`.

## Guardrails

These rules hold for every agent and every model. They exist because each one was broken once, and a learner would have been taught something false. When a rule here and your own judgement disagree, follow the rule and say why in your report.

### Evidence before text

1. **Run first, write second.** Before you write a lesson, put every program it shows in a scratch folder and run it with the current stable version (`rustc --version`, `go version` and so on). Write the version in the first line of `cases.ts` or `traces.ts`: `// Results from real runs with rustc 1.100.1.` `pnpm lint:lessons` warns when the line is missing.
2. **Paste, never retype.** Output and errors are copied from the terminal. You may cut lines and shorten a path to `main.rs`. You may not reword a message, fix its spacing or merge two runs.
3. **The program decides.** When a run surprises you, change the lesson, not the output. A surprise is often the best `Predict` question.
4. **Undefined behaviour proves nothing.** When a program has undefined behaviour or a data race, show its output only with a sentence that says the output is not reliable.
5. **Every claim has a source.** Each rule, version, edition change or number comes from a page in `sources`, or from a run. Open each link once. If you cannot find a source, leave the claim out.
6. **Unstable is not taught as stable.** Run nightly-only syntax on stable to see the refusal before you mention it, and say it is unstable.

### Questions that teach

- An `<Ask>` tests the one idea of the lesson. It cannot be answered from the wording alone.
- Each wrong option is a belief a real learner holds. Its `why` names the belief and corrects it. "Wrong" is never a `why`.
- The right option is not always the longest, and not always in the same place: vary it across the lesson and the section.
- The `final` question differs from `Predict`. It checks transfer: a new case, the same rule.
- Check every `why` against the program you ran.

### Scope and order

- One lesson is one idea. If you need a second `## The rule`, you have two lessons: add a row to the outline with the next free ID.
- Never rename, renumber or reuse a lesson ID or a course folder.
- Follow the outline order. Use only ideas taught in earlier lessons, or name the lesson that teaches them.
- Reuse shared parts (`Cases.svelte`, `Ints.svelte`, `memory.ts`) before you write a new component.

### Before you call a lesson done

Read the page as a learner who knows only the earlier lessons, and answer each point with yes:

- [ ] Problem: does it show a situation before any definition?
- [ ] Predict: could a learner get it wrong for a reason the `why` explains?
- [ ] Is each new term in **bold** once, and then always the same word?
- [ ] Does every code block, output and error match a run you made?
- [ ] Break it: is the error real and complete enough to read, and does the text say how to read it?
- [ ] Change it: does the text say what you will see after the edit, and did you run that edit?
- [ ] Does the mind map use only words from the lesson?
- [ ] Do `pnpm test`, `pnpm lint:lessons <course>`, `pnpm verify:traces <course>` and `pnpm build` pass? Read the end of the build log.
- [ ] Did you look at the page at 390 and 1440 pixels?

### Stopping half way

If you stop before every check passes, commit with `wip(<course>): ...` and say in the message which checks did not run. Add a dated handover to `development/docs/07-status.md`: what is done and checked, what is written and not checked, and the next step. Never call unchecked work done.

## Writing

- Short sentences, common words, active voice. Speak to "you".
- Define a term in **bold** at first use, then always use that same word.
- Say what happens in memory before you name the rule.
- No "just", "simply", "obviously" or "easy". No jokes in place of an explanation.
- Compare with everyday objects only when memory itself is harder to follow.
- Errors are help, not failure.
- Claims about speed, size or versions need a source or a measurement.

## Checks

```sh
pnpm test
pnpm lint:lessons <course>
pnpm verify:traces <course>
pnpm build
pnpm dev
```

Then open the lesson at 390 and 1440 pixels wide:

- [ ] Every answer gives a correct explanation, and the last one completes the lesson
- [ ] Every step of the trace agrees with its note, with Next and with the arrow keys
- [ ] The page never scrolls sideways
- [ ] The mind map can be read on its own
- [ ] Each source link opens the right page

Commit one lesson or one section at a time: `feat(rust): add lessons own-04 and own-05`.
