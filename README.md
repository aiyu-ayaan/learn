<img src="public/favicon.svg" alt="Learn logo" width="72" />

# Learn

**See your code in memory.** Free, interactive programming courses that show what your code does in memory, one step at a time. No sign-up. Your progress stays in your browser.

[![CI](https://img.shields.io/github/actions/workflow/status/aiyu-ayaan/learn/ci.yml?branch=master&label=ci&logo=githubactions&logoColor=white)](https://github.com/aiyu-ayaan/learn/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/actions/workflow/status/aiyu-ayaan/learn/release.yml?branch=master&label=release&logo=githubactions&logoColor=white)](https://github.com/aiyu-ayaan/learn/actions/workflows/release.yml)
[![Latest release](https://img.shields.io/github/v/release/aiyu-ayaan/learn?include_prereleases&label=version&logo=github)](https://github.com/aiyu-ayaan/learn/releases)
[![License: GPL-3.0](https://img.shields.io/github/license/aiyu-ayaan/learn)](LICENSE)
[![Last commit](https://img.shields.io/github/last-commit/aiyu-ayaan/learn/master)](https://github.com/aiyu-ayaan/learn/commits/master)

![Astro](https://img.shields.io/badge/site-Astro-BC52EE?logo=astro&logoColor=white)
![Svelte](https://img.shields.io/badge/islands-Svelte%205-FF3E00?logo=svelte&logoColor=white)
![TypeScript](https://img.shields.io/badge/language-TypeScript-3178C6?logo=typescript&logoColor=white)
![Courses](https://img.shields.io/badge/courses-Rust%20%7C%20Python%20%7C%20JavaScript%20%7C%20Go%20%7C%20C%2B%2B%20%7C%20Java-informational)
![Status](https://img.shields.io/badge/status-alpha-orange)

**Site:** <https://learn.aiyu.co.in/>

> Alpha (`v0.0.1-alpha.1`). Rust is the furthest along. The other courses cover their first sections. [The status page](development/docs/07-status.md) says what exists and what is not checked.

<p align="center"><img src="res/screenshots/desktop-memory.png" alt="The lesson Move: a Rust program beside its stack and heap, stepped to line 4" width="90%" /></p>

- A memory picture for every idea: stack, heap, pointers, and what a move or a borrow does to them
- You **predict first**, then watch the real program step through, then break it and read the real compiler or runtime error
- Short checks end each lesson; a wrong answer explains the belief behind it
- Simulators and interactive drawings for things a picture alone cannot show (overflow, growth, hashing, reachability)
- A mind map of every course, and official sources linked from every lesson
- Progress, answers and place saved in your browser only. Nothing is sent anywhere
- A [course progress tracker](/tracker) for checking off and reviewing completed lessons
- A [project completion page](/Completion) with circular progress by course and section
- Every program shown was run, and its output is pasted unchanged

## Courses

| Course | Lessons ready | Planned | Folder |
| --- | --- | --- | --- |
| Rust | 221 | 240 | [`courses/programming/rust`](courses/programming/rust) |
| Python | 33 | 112 | [`courses/programming/python`](courses/programming/python) |
| JavaScript | 23 | 110 | [`courses/programming/javascript`](courses/programming/javascript) |
| Go | 24 | 107 | [`courses/programming/go`](courses/programming/go) |
| C++ | 24 | 113 | [`courses/programming/cpp`](courses/programming/cpp) |
| Java | 32 | 121 | [`courses/programming/java`](courses/programming/java) |

Each course is a folder with a `course.yaml`, an `outline.md`, and one folder per lesson. Lesson IDs and course folder names are permanent, because saved progress depends on them.

## Course progress tracker

Open [/tracker](https://learn.aiyu.co.in/tracker) to see completed lessons across courses. You can mark a ready lesson complete or reopen it from the tracker. Progress stays in your browser, just like progress from the lesson pages.

Open [/Completion](https://learn.aiyu.co.in/Completion) to see how much of each course outline is ready. The circular indicators show course and section completion; unfinished section lesson counts come from the course outlines.

## How a lesson works

A lesson teaches one idea in 5 to 10 minutes:

1. **Problem.** One situation where the idea is needed.
2. **Predict.** You answer before you see the result.
3. **Watch it run.** A memory drawing, trace or simulator, stepped one line at a time.
4. **The rule.** The idea in one or two sentences.
5. **Break it.** A version that fails, with the real error explained.
6. **Change it, check it.** A small edit to try, then two or three questions.
7. **Mind map and sources.**

The design rules are in [`development/docs/03-learning-and-design.md`](development/docs/03-learning-and-design.md).

## Screenshots

<p align="center">
  <img src="res/screenshots/desktop-home.png" alt="Home: pick a course" width="49%" />
  <img src="res/screenshots/desktop-course.png" alt="The Rust course page" width="49%" />
</p>

<p align="center">
  <img src="res/screenshots/mobile-home.png" alt="Home on a phone" width="24%" />
  <img src="res/screenshots/mobile-memory.png" alt="A memory picture on a phone" width="24%" />
</p>

Captures of the dev build at 1440 and 390 pixels wide, in [`res/screenshots`](res/screenshots).

## Run it

Use pnpm, not npm.

```sh
pnpm install
pnpm dev                 # local site
pnpm test                # outline, progress and memory layout tests
pnpm lint:lessons rust   # lint one course
pnpm verify:traces       # runs the program behind every memory picture
pnpm build               # checks every course, then builds
```

`pnpm verify:traces` needs the compiler or runtime of each language. Give it a course name to check only that one: `pnpm verify:traces rust`.

Set `SITE_URL` to the address of the published site when you build for release: `SITE_URL=https://example.com pnpm build`. Canonical links, the sitemap and the pictures of shared links need it.

## Project layout

| Path | Holds |
| --- | --- |
| `courses/programming/<course>/` | Lessons, outlines, memory traces and simulators |
| `src/` | The Astro site, layouts, Svelte islands and shared code |
| `tools/` | Lesson linter and the trace verifier |
| `clips/`, `public/` | Lesson clips, favicon and share images |
| `development/` | Research, architecture, design rules, status and release notes |
| `res/screenshots/` | Pictures used in this README |

## Write a course or a lesson

Read [the create-course skill](.claude/skills/create-course/SKILL.md) first. A change is finished when `pnpm test`, `pnpm lint:lessons <course>`, `pnpm verify:traces <course>` and `pnpm build` pass, and you have looked at the page at 390 and 1440 pixels wide. Never invent compiler output, program output or learner numbers.

Plans and decisions are in [`development/`](development/docs/README.md). Releases are made by a marker in a commit on `master`; see [`development/docs/RELEASE.md`](development/docs/RELEASE.md). The changes of each release are in [`CHANGELOG.md`](CHANGELOG.md).

## License

Learn is free software under the [GNU General Public License v3.0](LICENSE).
