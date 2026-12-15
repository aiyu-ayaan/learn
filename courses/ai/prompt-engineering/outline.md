# Prompt engineering outline

38 lessons in 7 sections. Each ID is permanent: progress is stored against it, so a lesson can be renamed or moved but its ID never changes or gets reused.

Visual codes: D drawing, T trace, S simulator, C HyperFrames clip, none.

The course is planned and not yet written. The site shows it as "Coming soon" until its first lesson exists. Each row follows a page in the sources of `course.yaml`. Commands and features change often: check each one against its page, and run it, before you write the lesson.

## 0. Foundations

A clear request with a reason beats any trick.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `base-01` | What a prompt is | System prompt, user turn, assistant turn | D |
| `base-02` | Be clear and direct | The goal, the reader, what done looks like | none |
| `base-03` | Give the reason | Context that changes the answer | none |
| `base-04` | Examples | Few-shot examples, varied and relevant | none |
| `base-05` | Structure with XML tags | Keeping data apart from instructions | none |
| `base-06` | Roles | What a role changes | none |
| `base-07` | Long documents | Documents first, quotes before answers | none |
| `base-08` | Project: rewrite a vague prompt | Before, after, and the difference | none |

## 1. Output

Get the shape of answer you need.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `out-01` | Format | Prose, lists, tables, code | none |
| `out-02` | Length and style | Verbosity and tone | none |
| `out-03` | Structured outputs | JSON that matches a schema | none |
| `out-04` | Leaving prefill behind | What to do instead of a prefilled answer | none |
| `out-05` | Project: a reliable JSON extractor | Schema, examples, tests | none |

## 2. Thinking

Room to reason, and when it costs too much.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `think-01` | Extended thinking | What it is, when it helps | none |
| `think-02` | Effort | Trading depth for speed | none |
| `think-03` | Thinking between tool calls | Interleaved thinking | none |
| `think-04` | Overthinking | When less thinking gives a better answer | none |

## 3. Prompts for agents

Instructions for a model that acts.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `agt-01` | Tool descriptions | Names and descriptions a model can use | none |
| `agt-02` | Parallel tool calls | Asking for independent calls at once | none |
| `agt-03` | Long tasks and state | Notes, progress files, picking up again | none |
| `agt-04` | Autonomy and safety | When to act and when to ask | none |
| `agt-05` | Overeagerness | Extra files and changes nobody asked for | none |
| `agt-06` | Tests, not hard-coding | Solving the problem instead of the test | none |
| `agt-07` | Made-up results in coding | Read before you claim | none |
| `agt-08` | Orchestrating subagents | Delegating with a clear brief | none |
| `agt-09` | Chaining prompts | Steps with a check between them | D |
| `agt-10` | Project: a system prompt for a coding agent | Write, run, refine | none |

## 4. Evaluation

A prompt is only as good as the test that checks it.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `eval-01` | Define success | Criteria you can measure | none |
| `eval-02` | Build a test set | Cases, edge cases, expected results | none |
| `eval-03` | Grading | Code, model and human graders | D |
| `eval-04` | One change at a time | Comparing two prompts fairly | none |
| `eval-05` | Project: an eval harness | Ten cases, a score, a report | none |

## 5. Guardrails

Make answers safer and steadier.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `guard-01` | Fewer made-up answers | Allowing "I do not know", quoting sources | none |
| `guard-02` | Consistency | The same input, the same kind of answer | none |
| `guard-03` | Jailbreaks and prompt injection | Instructions hidden in data | D |
| `guard-04` | Keeping a prompt private | What a system prompt can and cannot hide | none |

## 6. When models change

Prompts that worked on one model may not on the next.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `model-01` | Prompting a new model | Reading a model guide | none |
| `model-02` | Migrating prompts | Testing old prompts on a new model | none |
