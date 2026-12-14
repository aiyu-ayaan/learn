# Research findings

Researched on 2026-12-14. Versions, sizes and endpoint behaviour marked "checked" were read from the source that day. "Reported" means a secondary source that was not confirmed.

## What makes people learn faster

| Finding | Source | What it means here |
| --- | --- | --- |
| A meta-study of 24 experiments found that what learners do with a visualisation matters more than how it looks. | Hundhausen, Douglas and Stasko 2002 | Never ship an animation that is only watched. Each one is paired with a prediction or a control. |
| A working group argued that visualisation has little value unless it engages learners in an active task. | Naps et al. 2002 | Lesson flow is predict, run, step, change. |
| A later review found that program visualisation mostly helps beginners, with too little evidence for finer claims. | ACM 2490822 | Good reason to build it. Measure our own results. |
| Teaching ownership as read, write and own permissions, with diagrams, raised Ownership Inventory scores from 48% to 57% (N = 342, d = 0.56). | Crichton, Gray and Krishnamurthi, OOPSLA 2023 | Use the permissions model in `own-09`, and test the same misconceptions. |
| Learners said the borrow checker clicked after writing a lot of code. "Clone guilt" made it harder than needed. | Rust Vision Doc group, 2026-06-25 | Many small exercises. Say early that cloning is fine (`own-04`, `own-14`). |
| Some learners feel that current resources lag behind the language. | Same post, interview quotes | Test every snippet against the newest stable release. |
| Experienced developers struggle because they must unlearn habits. | Same post | Offer optional "coming from C++, Java, Python" notes. |

The first three rows come from abstracts and later citations. The full papers were not read.

## Existing products

| Product | Does well | Gap we can fill |
| --- | --- | --- |
| The Rust Book | Complete, trusted | No step-through view of memory, little practice |
| [Brown edition of the Book](https://rust-book.cs.brown.edu/) | Quizzes and Aquascope memory diagrams. The closest competitor | Keeps the Book's structure and order. Try it in full before designing our lessons |
| Rust by Example | Short and runnable | Little explanation |
| Rustlings | Strong practice loop (65,000 stars) | Needs a local install, no visuals |
| Python Tutor | Step-through memory view, used by 30 million people by its own count | Does not list Rust among its languages |
| [RustOwl](https://github.com/cordx56/rustowl), [RustViz](https://github.com/rustviz/rustviz) | Show ownership and lifetimes on code | Tools, not courses |

**Opening:** none of these combines a full Rust course, step-through memory and current language coverage. This was a scan of well-known products, not an exhaustive market search.

## Where memory animations get their data

This is the most important technical question. A hand-drawn animation can be wrong, and 240 lessons are too many to animate frame by frame.

[Aquascope](https://github.com/cognitive-engineering-lab/aquascope) (MIT licence) runs a program in Miri, the Rust interpreter, and outputs each step as data: stack frames, locals, heap, moved values and undefined behaviour. It exports TypeScript types as well.

| Option | Good | Bad | Verdict |
| --- | --- | --- | --- |
| Aquascope at build time | Real program state, static JSON output | Research software with known crashes | **Use, behind our own format** |
| Traces written by hand | Can show anything, including threads | Can be wrong, slower to write | **Use as fallback** |
| Our own Rust interpreter | Full control | Very large project | Reject |
| Miri in the browser | Works on the learner's own code | Very large download, see below | Reject for now |

Limits found in the Aquascope source and open issues (it was not installed or run):

- It panics on unions (#196), on slices that borrow a stack array (#195) and on references into enum variants (#193).
- It gives special treatment to `Box`, `Vec` and `String` on the heap. Other types would need checking.
- Its step format has one stack, so it cannot describe several threads.
- It is tied to a specific nightly compiler. The README says `nightly-2024-12-15`, and the main branch says `nightly-2026-05-01`. Newer syntax may not trace.

So it must be tested on real lesson snippets before anything depends on it. That is the first task in phase 0 of [TODO.md](../TODO.md).

## Running the learner's code

| Option | Checked facts | Verdict |
| --- | --- | --- |
| Official Rust Playground | Allows cross-origin calls (`access-control-allow-origin: *`). Runs stable 1.100.1. Three test runs took 1.5 to 2.1 seconds. mdBook's run buttons use it by default. | **Use at launch** |
| Own runner | Playground code is open source (Axum and Docker) and can be self-hosted. Needs a server and careful sandboxing. | **Use later** |
| [Rubri](https://github.com/LyonSyonII/rubri): Miri in the browser | Interpreter is 17 MB and `core` is 16 MB, both compressed. No crates or multiple files. Built in 2024. | Reject |
| [Rubrc](https://github.com/oligamiq/rubrc): `rustc` in the browser | Its README says it is not ready for production. Needs cross-origin isolation headers. No licence was detected. | Watch |
| BrowserPod | Rust must be compiled offline first. Cannot be self-hosted without an enterprise licence. | Reject |

**Playground risk.** No published terms or rate limits were found. A maintainer titled one issue "Add defaults for all the people inappropriately using an internal API" (#370), and wrote in another that "Plenty of resources already make use of the Playground" (#409). It is tolerated, not guaranteed. Therefore: call it only when the learner presses Run, always ship the expected output with the lesson, keep it behind one replaceable module, and ask the maintainers before a public launch.

## Frontend framework

The site is mostly text with islands of heavy interaction. That favours a static site generator that ships JavaScript only for the interactive parts.

| Option | Version | For | Against |
| --- | --- | --- | --- |
| **Astro + Svelte 5** | 7.5.1, 5.61.0 | Zero JavaScript by default, loads an island when it scrolls into view, MDX, typed content. Svelte has built-in motion and compact SVG code. | Two tools to learn |
| Astro + React | 19.3.1 | Largest ecosystem | Heavier runtime for many small islands |
| Astro + Solid | 2.0.5 | Fast updates | Smaller ecosystem, no built-in motion |
| SvelteKit | 3.5.2 | One framework for app and site | Ships more JavaScript on text pages, content tools are do-it-yourself |
| Leptos | 0.8.23 | All Rust | WebAssembly download, weaker tools for animation, MDX and editors |
| mdBook | 0.5.4 | Simplest, and familiar to Rust readers | Not built for a custom interactive interface |

**Choice: Astro with Svelte 5.** Interaction here is mostly SVG and DOM work, which WebAssembly does not speed up. Reported Leptos island sizes vary from 26 KB to 348 KB between sources, so no exact comparison is claimed. The For and Against columns are engineering judgement, not benchmarks.

Library sizes, gzipped, from Bundlephobia:

| Library | Size | Note |
| --- | --- | --- |
| Svelte | 12 KB | Whole package |
| GSAP | 27 KB | Not needed on lesson pages |
| CodeMirror 6 | 119 KB | Loaded only when the learner starts editing |
| CodeMirror Rust mode | 122 KB | Probably overlaps with the row above, so do not add them |

Monaco, the VS Code editor, is a much larger package. Shiki colours static code at build time and adds no JavaScript to the page.

## HyperFrames

[HyperFrames](https://github.com/heygen-com/hyperframes) 0.10.43 turns an HTML timeline into a video, or plays it live with `<hyperframes-player>`.

Good fit: a fixed story with a start and an end, such as "why does a `Vec` move when it grows?".

Poor fit: anything that reacts to the learner. Checked reasons:

- Each live player is an iframe. It needs about 40 KB for the player and 283 KB for the runtime, gzipped.
- It exposes `play`, `pause` and `seek` on a timeline, not steps through program state.
- A page can push data in with `setRuntimeData()`. The runtime contains a `registerRuntimeDataHandler` function that appears to receive it, but no documentation for that side was found.

So the proposal is: **HyperFrames makes the clips, Svelte makes the interactive parts.** The alternative is a live player on each trace lesson, moved with `seek()` at every step. It would use one tool for everything, at the cost of the download above and no simple way to react to learner input. This choice is listed in the TODO as yours to make. Clips ship as video files with a poster and transcript. The licence is permissive: the repository says Apache 2.0, and the player README says MIT.

## Licences to respect

- **Book and Brown edition text:** write our own words and link to theirs. Both are openly licensed, but original prose avoids attribution work.
- **Ownership Inventory questions:** write our own questions about the same misconceptions.
- **GSAP:** free while learners pay nothing. Its licence asks for a paid plan if users are charged. It is used only to render clips, but check this again before adding paid plans.

## Sources

- [Meta-study of algorithm visualisation effectiveness](https://www.academia.edu/15636659/A_Meta_Study_of_Algorithm_Visualization_Effectiveness)
- [Exploring the role of visualisation and engagement](https://typeset.io/pdf/exploring-the-role-of-visualization-and-engagement-in-bhelf2687d.pdf)
- [Review of program visualisation, ACM 2490822](https://www.doi.org/10.1145/2490822)
- [A Grounded Conceptual Model for Ownership Types in Rust](https://cs.brown.edu/~sk/Publications/Papers/Published/cgk-grounded-model-rust-ownership/)
- [The many journeys of learning Rust](https://blog.rust-lang.org/2026/06/25/vision-doc-journeys-to-learning-rust)
- [Rust release notes](https://github.com/rust-lang/rust/blob/master/RELEASES.md) and [Rust 1.100](https://blog.rust-lang.org/2026/11/12/Rust-1.100.0/)
- Rust Playground: [repository](https://github.com/rust-lang/rust-playground), [issue 370](https://github.com/rust-lang/rust-playground/issues/370), [issue 409](https://github.com/rust-lang/rust-playground/issues/409)
- [mdBook Playground support](https://github.com/rust-lang/mdBook/blob/master/guide/src/format/mdbook.md)
- BrowserPod: [Rust support](https://labs.leaningtech.com/blog/browserpod-rust), [licence](https://browserpod.io/license)
- [HyperFrames player](https://hyperframes.heygen.com/packages/player)
- [GSAP licence](https://gsap.com/community/standard-license/)
- [Leptos islands write-up](https://benw.is/posts/leptos-islands)
- [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/)
- [Python Tutor](https://pythontutor.com/)
