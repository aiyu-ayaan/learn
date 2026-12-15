# Antigravity outline

67 lessons in 10 sections. Each ID is permanent: progress is stored against it, so a lesson can be renamed or moved but its ID never changes or gets reused.

Visual codes: D drawing, T trace, S simulator, C HyperFrames clip, none.

The course is planned and not yet written. The site shows it as "Coming soon" until its first lesson exists. Each row follows a page in the sources of `course.yaml`. Commands and features change often: check each one against its page, and run it, before you write the lesson.

## 0. Getting started

Three ways to run the same agent.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `start-01` | Three ways to run Antigravity | App, IDE and CLI compared | D |
| `start-02` | Install | App, IDE, `agy` | none |
| `start-03` | Models | Gemini models, Orchestrator, your own API key | none |
| `start-04` | How the agent works | The agent loop, core components | D |
| `start-05` | Project: a first task in the App | Ask, watch, review | none |

## 1. The CLI

`agy` in the terminal, from the first prompt to CI.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `cli-01` | Starting `agy` | Settings and quick tips | none |
| `cli-02` | Prompting | The prompt box, mentions, media, `$EDITOR` | none |
| `cli-03` | Execution modes | default, accept-edits, auto, plan | S |
| `cli-04` | Conversations | Resume, `/fork`, `/rewind`, `/compact`, transcript mode | D |
| `cli-05` | Headless mode | `-p`, JSON and streaming output, exit codes | none |
| `cli-06` | The ACP server | `agy acp` | none |
| `cli-07` | Status line, title and Vim mode | Shaping the terminal | none |
| `cli-08` | Best practices | Verification loops, explore then plan then execute | none |
| `cli-09` | Project: a CLI session from start to finish | Plan, build, rewind, commit | none |

## 2. Plans and artifacts

Review what the agent intends, and what it did.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `art-01` | `/plan` | Planning before editing | none |
| `art-02` | The implementation plan | Reading and changing a plan | D |
| `art-03` | Artifacts | Walkthroughs and screenshots | D |
| `art-04` | Artifact review policy | Request review or always proceed | none |
| `art-05` | Reviewing changes | The review pane, the diff viewer, comments | none |
| `art-06` | `/grill-me` | A design interview before the plan | none |
| `art-07` | Project: plan, build, review | One feature through every review step | none |

## 3. Customising

Rules, skills, hooks, MCP and plugins.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `cus-01` | Rules | Where rules live, workspace and global | none |
| `cus-02` | Activation modes | Frontmatter, file includes, size limits | none |
| `cus-03` | Skills | `SKILL.md`, how the agent picks a skill | none |
| `cus-04` | Better skills | Negative triggers, scripts, `/learn` | none |
| `cus-05` | Hooks | `SessionStart`, `PreToolUse`, `PostToolUse`, `PreInvocation`, `PostInvocation`, `Stop` | D |
| `cus-06` | The hook contract | Matchers, input, output, timeouts | none |
| `cus-07` | Custom subagents | Agents with their own instructions | none |
| `cus-08` | MCP | Configuration, lazy and eager tools, authentication | none |
| `cus-09` | MCP Apps | Interactive panels inside the agent | none |
| `cus-10` | Plugins and the Marketplace | Install, configure, build your own | none |
| `cus-11` | Customization discovery | Where Antigravity looks, which file wins | D |
| `cus-12` | Project: a plugin for your team | Rules, a skill and a hook in one plugin | none |

## 4. Permissions and safety

How much the agent may do without asking.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `safe-01` | Agent permissions | Levels in the App and the CLI | S |
| `safe-02` | CLI permission rules | Actions, matching rules, defaults | none |
| `safe-03` | The terminal sandbox | What the sandbox blocks | none |
| `safe-04` | Browser allowlist and denylist | Which sites the agent may open | none |
| `safe-05` | Unattended runs | Choosing a level when nobody watches | none |
| `safe-06` | Verification and guardrails | A layered check loop, catching made-up results | none |

## 5. Browser

An agent that opens, tests and records web pages.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `web-01` | Browser use | Starting a browser task, `/browser` | none |
| `web-02` | Built-in browser and browser subagent | Two ways to browse | D |
| `web-03` | Parallel tabs and taking over | Watching, pausing, signing in yourself | none |
| `web-04` | Recordings and Chrome profiles | Evidence of what the agent did | none |
| `web-05` | Project: test a web app with the browser agent | Write the checks, read the recording | none |

## 6. Agent patterns

One agent, two models, or many agents.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `pat-01` | Choosing a pattern | Single thread, Orchestrator, Boost, Swarm, workflows | D |
| `pat-02` | Orchestrator | Two models in one chat | none |
| `pat-03` | `/boost` | Depth on one problem | none |
| `pat-04` | `/swarm` | Breadth across many parts | S |
| `pat-05` | `/teamwork` | Agent teams | none |
| `pat-06` | `/run-workflow` | Repeatable multi-step scripts | none |
| `pat-07` | `/goal` | Working until a goal is met | none |
| `pat-08` | `/schedule` and automations | One-shot and recurring runs | none |
| `pat-09` | Project: migrate a module with a swarm | Split, run, verify, merge | none |

## 7. Working remotely

Projects, remote agents and control from elsewhere.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `rem-01` | Projects | Workspaces against projects | none |
| `rem-02` | Forking conversations | What a fork inherits | none |
| `rem-03` | Remote agents | Agents that run in the cloud | none |
| `rem-04` | Remote Control | Driving a local session from another device | none |
| `rem-05` | Enterprise and Workspace accounts | Plans and administration | none |

## 8. The IDE

Antigravity inside an editor.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `ide-01` | Agent side panel and overview | Working with the agent beside your code | none |
| `ide-02` | Tab completion | Supercomplete and Tab-to-Jump | none |
| `ide-03` | Extensions for other editors | VS Code, JetBrains, Xcode, Zed and more | none |
| `ide-04` | IDE workflows | Agent-generated workflows | none |
| `ide-05` | Jupyter notebooks | The agent in a notebook | none |

## 9. Moving between agents

Bring your setup from another tool.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `mig-01` | From Claude Code | What migrates, how files are converted | none |
| `mig-02` | From Cursor and Codex | The other migration guides | none |
| `mig-03` | Workflows to skills | Turning old workflows into skills | none |
| `mig-04` | Project: one repository, two agents | Shared `AGENTS.md`, MCP and skills | none |
