# AI coding agents outline

32 lessons in 5 sections. Each ID is permanent: progress is stored against it, so a lesson can be renamed or moved but its ID never changes or gets reused.

Visual codes: D drawing, T trace, S simulator, C HyperFrames clip, none.

The course is planned and not yet written. The site shows it as "Coming soon" until its first lesson exists. Each row follows a page in the sources of `course.yaml`. Commands and features change often: check each one against its page, and run it, before you write the lesson.

## 0. What an agent is

A model, a loop and some tools. Everything else builds on this.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `fnd-01` | A model, a loop and tools | The agent loop: read, decide, call a tool, read the result | D |
| `fnd-02` | Tokens | Text becomes tokens, why the count decides cost and limits | S |
| `fnd-03` | Models and effort | Choosing a model, effort levels, speed against depth | none |
| `fnd-04` | Where agents run | Terminal, IDE, desktop, cloud | D |
| `fnd-05` | Project: your first agent session | Ask for a change, read the diff, undo it | none |

## 1. The context window

The centre of the course. An agent knows only what is in its context.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `ctx-01` | What the model sees | System prompt, instruction files, messages, tool results, in order | T |
| `ctx-02` | Filling up | Context limits, which parts cost the most tokens | S |
| `ctx-03` | Compaction | Summaries, what is lost and what stays | T |
| `ctx-04` | Memory between sessions | Instruction files, rules, saved memory | D |
| `ctx-05` | Prompt caching | A stable prefix, cache hits, why order matters | S |
| `ctx-06` | Project: trim a bloated context | Measure a session, move facts into files, compare | none |

## 2. Agent patterns

Known steps make a workflow. Unknown steps need an agent.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `pat-01` | The augmented model | A model with retrieval, tools and memory | D |
| `pat-02` | Prompt chaining | Fixed steps with a check between them | D |
| `pat-03` | Routing | Sort the input, send it to the right handler | D |
| `pat-04` | Parallel work | Sectioning and voting | D |
| `pat-05` | Orchestrator and workers | A planner splits the task while it runs | D |
| `pat-06` | Evaluator and optimizer | One writes, one judges, repeat | D |
| `pat-07` | Workflow or agent? | When the steps are known, when they are not | none |
| `pat-08` | Project: pick a pattern for three tasks | Justify each choice, then run one | none |

## 3. Orchestration in practice

Many agents, one result. Keep the contexts apart, merge with care.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `orc-01` | Subagents | A fresh context, a summary back | T |
| `orc-02` | Parallel sessions and worktrees | Git worktrees, branches, merging | D |
| `orc-03` | Teams and swarms | Claude Code agent teams, Antigravity `/swarm` and `/teamwork` | S |
| `orc-04` | Dynamic workflows | Scripts that fan out, verify and gather | none |
| `orc-05` | Long runs | Goals, schedules, running unattended | none |
| `orc-06` | Usage limits | Quotas, a run that stops half way, picking it up again | none |
| `orc-07` | Project: writers and a verifier | Several writers, one checker, one merge | none |

## 4. Trust and verification

An agent's claim is not evidence. A run is.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `grd-01` | Verify, do not trust | Tests, running the program, reading the diff | none |
| `grd-02` | Agents that overreach | Hard-coded tests, extra files, edits nobody asked for | none |
| `grd-03` | Prompt injection | Text from files and pages is data, not instructions | D |
| `grd-04` | Sandboxes and permissions | What an agent may touch, and how to limit it | D |
| `grd-05` | Secrets and private data | Keeping keys out of prompts, logs and commits | none |
| `grd-06` | Project: an agent run you can audit | Plan, log, checks, handover note | none |
