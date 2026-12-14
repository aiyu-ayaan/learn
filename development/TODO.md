# TODO

Status on 2026-12-15: development is paused. 145 of 803 lessons are written. See [docs/07-status.md](docs/07-status.md) for what was checked and how to go on. Documents: [docs/README.md](docs/README.md).

## Decisions needed from you

Phase 0 was built on the proposed answers. Phase 1 waits for your confirmation.

- [ ] **Where Rust is used.** Proposed: Rust for build tools and the later API, Astro and Svelte for the interface. The alternative is an all-Rust interface with Leptos.
- [ ] **Role of HyperFrames.** You asked for animation with HyperFrames. Proposed: use it for about 29 short clips, and Svelte for every animation the learner controls. Each live HyperFrames player is an iframe with about 283 KB of runtime, and it plays a timeline instead of tracking program state. The alternative is live HyperFrames players on trace lessons too.
- [ ] **Running code.** Proposed: the official Rust Playground at launch, our own runner later.
- [ ] **Visual direction.** Rebuilt: neutral dark pages, one colour per course, covers drawn from memory traces. Approve it from the running site.
- [ ] **First release.** Proposed: units 0 to 4 (62 lessons), released one unit at a time.
- [ ] **Name and domain.** Not chosen.
- [x] **GitHub repository.** Private repository `aiyu-ayaan/learn`. Phases are tracked on the dev board.

## Research (done)

- [x] How people learn from visualisation, and what makes Rust hard
- [x] Existing products
- [x] Sources of memory traces
- [x] Options for running Rust code
- [x] Frontend framework
- [x] Where HyperFrames fits
- [x] Full curriculum, checked against seven official books (see [coverage](docs/05-coverage.md) for limits)
- [x] Progress storage and path to accounts
- [x] Learning template and visual proposal

## Phase 0: Prove the risky parts

Small throwaway experiments. Results: [docs/06-phase-0-results.md](docs/06-phase-0-results.md).

- [x] Run Aquascope on 15 real lesson snippets. Record which ones work. If fewer than 10 work, plan for mostly hand-written traces
- [x] Draw one trace (`own-03`) in Svelte on desktop and phone
- [x] Render one 30-second HyperFrames clip in the same visual style. Note the time it took and the file size
- [x] Mock up the home page, a lesson and the course map with `/frontend-design:frontend-design`
- [ ] Ask the Rust Playground maintainers whether this use is welcome
- [x] Update local Rust from 1.99.1 to the current stable release

**Done when:** the trace approach is confirmed and you have approved the mockups.

## Phase 1: Five pilot lessons

- [x] Site skeleton, lesson layout, fonts and colours
- [ ] `cargo xtask content`: lesson check, snippet tests, real compiler errors
- [ ] Trace format, recorder and player
- [ ] Check components and the code editor with Run
- [ ] Progress in `localStorage`: saving and backup are done. Upgrade and export are not
- [ ] CI: snippets, site tests, accessibility, size budget
- [x] Lessons: `fnd-04`, `own-01`, `own-02`, `own-03` and `own-08` are written
- [ ] Test with five learners. Compare answers before and after
- [ ] Record how long each lesson took, then plan the rest from that number

**Done when:** five learners finished the pilots and the lesson template is fixed.

## Phase 2: First public release

- [x] Unit 0: Foundations (7)
- [x] Unit 1: Getting started (7)
- [x] Unit 2: Language basics (19)
- [x] Unit 3: Ownership and borrowing (16)
- [x] Unit 4: Structs, enums and patterns (13)
- [ ] First four HyperFrames clips
- [ ] Home page, course map, search
- [x] Titles, descriptions, sitemap, structured data and pictures for shared links
- [ ] Hosting, domain, privacy page. Set `SITE_URL` in the build settings, or the sitemap stays empty

**Done when:** units 0 to 4 are public and pass all checks.

## Phase 3: Complete the course

Core:

- [x] Unit 5: Modules, crates and Cargo (17)
- [x] Unit 6: Collections and text (11)
- [ ] Unit 7: Error handling (8)
- [ ] Unit 8: Generics and traits (19)
- [ ] Unit 9: Lifetimes (9)

Intermediate:

- [ ] Unit 10: Closures and iterators (10)
- [ ] Unit 11: Smart pointers (11)
- [ ] Unit 12: Testing and diagnosis (8)
- [ ] Unit 13: Files, processes and networks (10)

Advanced:

- [ ] Unit 14: Threads (14)
- [ ] Unit 15: Async (16)
- [ ] Unit 16: Macros (9)
- [ ] Unit 17: Unsafe and low level (17)
- [ ] Unit 18: Advanced language and design (12)
- [ ] Unit 19: Capstones (7)

Phase 4 can start any time after phase 2.

## Other courses

Each has a full outline, a cover and a complete section 1.

- [ ] Python (112 lessons): section 1 (`name-01` to `name-10`) written
- [ ] JavaScript (110): section 1 (`val-01` to `val-08`) written
- [ ] Go (107): section 1 (`bas-01` to `bas-11`) and `mem-07` written
- [ ] C++ (113): section 1 (`bas-01` to `bas-12`) and `cls-04` written
- [ ] Java (121): section 1 (`bas-01` to `bas-11`) and `ref-02` written
- [ ] Check C++ `bas-04` to `bas-12` and Java `bas-04` to `bas-11` in a browser at 390 and 1440 pixels
- [ ] Compare each outline with its official documentation, as was done for Rust in [docs/05-coverage.md](docs/05-coverage.md)

## Phase 4: Accounts

- [ ] Axum API with SQLite
- [ ] GitHub login and server sessions
- [ ] Merge local progress at first login, with tests for repeated merges
- [ ] Data export and account deletion
- [ ] Security review before release

## Phase 5: Own code runner

- [ ] Isolated runner on a separate machine, with strict limits
- [ ] Memory traces for code the learner writes
- [ ] Security review before release

## Every Rust release (six weeks)

Next: 1.101, due 2026-12-24.

- [ ] Run all snippets on the new version
- [ ] Read the release notes and update [docs/05-coverage.md](docs/05-coverage.md)
- [ ] Compare the official book outlines for new sections
