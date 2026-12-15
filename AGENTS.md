# For AI agents

- Before you add or change anything in `courses/`, read `.claude/skills/create-course/SKILL.md` and follow it.
- Use pnpm, never npm.
- A change is finished when `pnpm test`, `pnpm lint:lessons <course>`, `pnpm verify:traces <course>` and `pnpm build` pass, and you have looked at the page at 390 and 1440 pixels wide.
- Lesson IDs and course folder names are permanent. Saved progress depends on them.
- Never invent ratings, learner numbers, compiler output or program output.
- Run every program a lesson shows before you write the lesson, and paste its output and errors unchanged. If a run surprises you, change the lesson, not the output.
- Every claim in a lesson comes from a run or from a page in its `sources`. No source, no claim.
- Each `<Ask>` has one right answer. Each wrong answer is a real belief, and its `why` corrects it.
- Never call unchecked work done. Stopping early: commit as `wip(...)`, and write a handover in `development/docs/07-status.md`.
- The full guardrails are in the Guardrails section of the create-course skill.
- The design rules are in `development/docs/03-learning-and-design.md`.
