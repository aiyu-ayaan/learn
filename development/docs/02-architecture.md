# Architecture

Status: the site, the content module, traces, clips and local progress are built. The Rust build tools, code runner, search and accounts are not.

## Summary

A static site made by Astro. Rust tools run at build time: they test every snippet, record memory traces and capture real compiler errors. The browser only plays the results back. A Rust API joins later for accounts.

```text
 AUTHORING            BUILD (Rust tools)               BROWSER (static)
 lesson.mdx ───────►  check structure          ┌────►  Astro page (HTML)
 snippets/*.rs ────►  compile and run          │       Svelte islands:
                      capture errors, output ──┤         trace player
                      record memory traces     │         simulators
 clips/*.html ─────►  HyperFrames render ──────┘         checks, editor
                                                       localStorage progress
 LATER                                                     │ sync after login
                      Axum API + SQLite  ◄─────────────────┘
                      code runner (sandboxed)
```

## Stack

| Part | Choice | When |
| --- | --- | --- |
| Site | Astro 7, MDX, content collections | Phase 1 |
| Interactive parts | Svelte 5, TypeScript, SVG | Phase 1 |
| Motion | Svelte's built-in motion and CSS. No extra library | Phase 1 |
| Static code colouring | Shiki, at build time | Phase 1 |
| Editor | CodeMirror 6, loaded on first edit | Phase 1 |
| Build tools | Rust `xtask` crate | Phase 1 |
| Traces | Aquascope in a pinned Docker image, plus hand-written traces | Phase 1 |
| Clips | HyperFrames, rendered to video | Phase 2 |
| Search | Pagefind, static | Phase 2 |
| Hosting | Cloudflare Pages. Free plan: 20,000 files, 25 MiB per file | Phase 2 |
| API | Axum, SQLx, SQLite, `tower-sessions`, `axum-login` | Phase 4 |

SQLite is enough for one server and small progress records. Move to PostgreSQL when a second API server is needed.

## Repository layout

```text
learn/
├── courses/                all content, and nothing else
│   └── programming/        a category, shown as a shelf on the home page
│       └── rust/           a course. The folder name is the URL and the progress key
│           ├── course.yaml   title, colour, outcomes, requirements, stages
│           ├── outline.md    every section and lesson, written or planned
│           ├── cover.ts      the `b = a` trace on the cover
│           └── lessons/own-03/
│               ├── lesson.mdx   the text, with the mind map in its front matter
│               ├── traces.ts    memory traces
│               └── *.svelte     simulators and drawings used only here
├── src/
│   ├── content.config.ts   the schema of a course and a lesson
│   ├── components/         player, questions, mind map, outline, cover
│   ├── lib/                courses, outline parser, trace layout, progress
│   └── pages/[course]/     course page, mind map, lesson page
├── clips/                  HyperFrames projects. Rendered files are in public/clips/
├── tools/                  trace check, Aquascope recorder
├── development/            research, decisions, TODO
└── .claude/skills/create-course/   how an agent writes a course
```

A new course is a new folder under `courses/`. Site code does not change. The only other file to touch is `tools/verify-traces.mjs`, which must know how to run the language.

The build stops when a course or a lesson breaks the pattern: a missing step, a repeated or unknown lesson ID, a question without exactly one right answer, a clip without its file, or a stage list that misses a section.

## Build tools in Rust

One command, `cargo xtask content`, does the following:

1. Check each lesson: ID is unique and permanent, prerequisites exist, required sections are present.
2. Compile and run each snippet with the pinned stable compiler, and save its real output.
3. For snippets marked as failing, check the expected error code such as `E0382`, and save the compiler's JSON diagnostics. The page then shows the true error.
4. Record memory traces and convert them to our format.
5. Check coverage against the official outlines.

Any failure stops the build. This is what keeps 240 lessons correct when Rust changes.

## Trace format

Our own format sits between the recorder and the player. Aquascope can then be replaced, hand-written traces work the same way, and another language can use the same player. The Rust types are the source, and `ts-rs` creates the TypeScript types.

```rust
struct Trace {
    version: u32,
    source: String,
    origin: Origin,         // Recorded { tool, compiler } or Authored
    steps: Vec<Step>,
    ending: Ending,         // Finished, Panicked(msg), UndefinedBehaviour(msg)
}

struct Step {
    line: u32,
    threads: Vec<Thread>,   // stack frames and their locals
    heap: Vec<Allocation>,  // stable ID, label, state: live or freed
    events: Vec<Event>,     // Move, Copy, Borrow, Release, Alloc, Realloc, Drop...
    note: Option<String>,   // one sentence, also read by screen readers
}
```

- Each step holds the full state. Stepping backwards and jumping then need no replay.
- Allocation IDs stay the same between steps, so the player can animate one object moving.
- Recorded traces give state. Moves, allocations and frees can be worked out by comparing steps. Borrows cannot always be, so a snippet may carry author annotations.
- A trace marked `Authored` shows "Illustration" in the interface. The learner should know which ones are recordings.

**Interactive variants.** A static site cannot trace code the learner just typed. Instead, a lesson offers switches such as "pass by value, by `&`, by `&mut`", and each choice has its own trace made at build time. Tracing free-form code waits for our own server in phase 5.

**Simulators** cover open-ended input, such as pushing any number of items to a `Vec`. They are small TypeScript models with tests that compare them to real Rust output where possible.

## Running code

```ts
interface CodeRunner {
  run(code: string, signal: AbortSignal): Promise<RunResult>;
}
```

- Phase 1 uses the Rust Playground, only on a press of Run, with a time limit and a clear message on failure.
- Every lesson works without it, because expected output ships with the page.
- Program output is always shown as plain text and never inserted as HTML.
- Phase 5 replaces it with our own runner: no network, read-only files, limits on memory, CPU, processes and time, on a machine separate from the API and its database.

## Progress

Stored in `localStorage` under `learn.progress`.

```ts
interface Progress {
  version: 1;
  lessons: Record<LessonId, {       // "rust/own-03", never a URL
    startedAt: string;
    completedAt?: string;
  }>;
  last?: { lesson: LessonId; at: string };
}
```

- Built in `src/lib/progress.ts`. Attempts per question and a device ID are added when accounts need them.
- Drafts of edited code go under separate keys, with a size limit, so a large draft cannot damage progress.
- All reads validate the data. Unreadable data is moved to a backup key, not deleted.
- `version` drives upgrades. Each upgrade is a pure, tested function.
- The site works without storage, as in some private windows, and says that progress will not be saved.
- The learner can export and import progress as a file. This matters because browsers can clear storage.

**Later, with accounts.** On first login the browser sends its progress and the server merges it:

| Field | Rule |
| --- | --- |
| Completed, passed | Once true, stays true. Keep the earliest date |
| Attempts | Keep the larger number |
| Last lesson | Keep the newest |

Merging the same data twice changes nothing, so retries are safe. The local copy stays, so the site still works offline.

**Accounts.** Start with GitHub login and no passwords to protect. Use a server session in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie, with the API on a subdomain of the site. Add CSRF protection, export and account deletion from the first release. Learning never requires an account.

## Performance budget

Targets to enforce in CI. They are goals, not measurements.

| Item | Budget, gzipped |
| --- | --- |
| JavaScript on a text-only lesson | 15 KB |
| JavaScript with a trace player | 50 KB |
| One trace | 30 KB |
| Editor, on demand | 250 KB |
| Clip | 3 MB, loaded only on play |

Also: main content visible within 2.5 seconds on a mid-range phone, and 60 frames per second while stepping.

## Testing

- `xtask`: unit tests, plus one good and one bad sample lesson.
- Trace player: step forward, back, jump, reduced motion, keyboard.
- Progress: upgrade, merge, corrupt data, storage unavailable.
- End to end with Playwright: open a lesson, predict, step, pass the check, reload, progress kept.
- Accessibility: automated checks in CI, and a manual pass with a keyboard and a screen reader for each new component type.

## Decisions

| # | Decision | Reason | Reconsider when |
| --- | --- | --- | --- |
| 1 | Static first | Cheap, fast, no accounts needed to learn | Accounts arrive |
| 2 | Astro and Svelte | Mostly text with heavy islands | The site must be all Rust |
| 3 | Rust for tools and API, not the interface | Same compiler checks the content | Same |
| 4 | Traces made at build time | Accurate and needs no server | Learners need to trace their own code |
| 5 | Own trace format | Aquascope is fragile and tied to one compiler | Never, it is small |
| 6 | HyperFrames for clips only | It plays timelines, it does not model program state | Its data interface is documented |
| 7 | Progress keyed by permanent IDs | Lessons will move and be renamed | Never |
| 8 | Many courses from the start, one folder each | The owner wants a platform, not a Rust site | Never |
| 9 | pnpm | The owner's choice | Never |

## Risks

| Risk | Effect | Response |
| --- | --- | --- |
| Aquascope fails on many snippets | More traces by hand | Spike first. The format hides the change |
| 240 lessons is a lot of writing | Never finished | Release by unit. Measure five pilot lessons first |
| Playground blocks or changes | Run button stops | Saved outputs, one replaceable module |
| Rust changes every six weeks | Stale lessons | CI runs all snippets on stable and beta |
| Animation takes over from practice | Looks good, teaches little | Every visual needs a prediction or control |
