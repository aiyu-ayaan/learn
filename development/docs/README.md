# Learn: project documents

A website that teaches programming with interactive memory drawings and animation. Rust is the first course. Research was done on 2026-12-14, and phase 0 was built the same day.

| Document | Answers |
| --- | --- |
| [01-research.md](01-research.md) | What works for learners, what exists, which tools fit, with sources |
| [02-architecture.md](02-architecture.md) | How it is built, stored, tested and later connected to accounts |
| [03-learning-and-design.md](03-learning-and-design.md) | Lesson template, types of animation, visual direction |
| [04-curriculum.md](04-curriculum.md) | All 240 Rust lessons and the visual each one needs |
| [05-coverage.md](05-coverage.md) | Official Rust documentation mapped to lessons, and what was not checked |
| [06-phase-0-results.md](06-phase-0-results.md) | What the first experiments proved, with numbers |
| [../TODO.md](../TODO.md) | Open decisions, phases and tasks |

## The plan in short

- **Goal:** a learner understands what code does in memory, fast, by predicting and stepping, not by watching.
- **Site:** static, made with Astro and Svelte 5.
- **Rust:** build tools now, accounts API later.
- **Memory visuals:** recorded from real Rust programs where possible, written by hand where not.
- **HyperFrames:** short explainer clips. The interactive parts are Svelte.
- **Progress:** in the browser, with a format ready to merge into an account.
- **Order:** prove the risky parts, make five pilot lessons, then release unit by unit.

## Not planned

Native apps, videos with presenters, social features, an AI tutor, payments, and a second language before the Rust course proves itself.
