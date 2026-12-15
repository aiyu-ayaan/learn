# Claude Code outline

129 lessons in 15 sections. Each ID is permanent: progress is stored against it, so a lesson can be renamed or moved but its ID never changes or gets reused.

Visual codes: D drawing, T trace, S simulator, C HyperFrames clip, none.

The course is planned and not yet written. The site shows it as "Coming soon" until its first lesson exists. Each row follows a page in the sources of `course.yaml`. Commands and features change often: check each one against its page, and run it, before you write the lesson.

## 0. Getting started

Install it, ask for one change and read what it did.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `start-01` | What Claude Code is | The agentic loop, what it can read and run | D |
| `start-02` | Install and log in | Native install, accounts, first launch | none |
| `start-03` | Your first change | Ask, read the diff, accept or reject | none |
| `start-04` | Where it runs | Terminal, VS Code, JetBrains, desktop, web, mobile | D |
| `start-05` | Project: fix a bug end to end | Find it, fix it, run the tests | none |

## 1. Everyday use

The prompt box, commands and shortcuts you use every hour.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `use-01` | The prompt box | Multiline input, `@` mentions, pasting images | none |
| `use-02` | Commands | Built-in slash commands, `/help` | none |
| `use-03` | Shortcuts and Vim mode | Keyboard shortcuts, `keybindings.json`, Vim editing | none |
| `use-04` | Background commands and queued messages | Long Bash runs, typing while Claude works | none |
| `use-05` | Side questions and the task list | `/btw`, the task list, the session recap | none |
| `use-06` | Reviewing changes | `/diff`, reading and rejecting edits | none |
| `use-07` | Terminal setup | tmux, notifications, themes, wide terminals | none |
| `use-08` | Project: a feature without leaving the keyboard | Plan, edit, review with shortcuts only | none |

## 2. Context and memory

What Claude Code loads, what it keeps and what it forgets.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `mem-01` | The context window | What the timeline shows, `/context` | T |
| `mem-02` | `CLAUDE.md` | Where it goes, what to write in it | D |
| `mem-03` | Imports and rules | `@` imports, `.claude/rules/`, path-scoped rules | none |
| `mem-04` | `AGENTS.md` | Sharing instructions with other coding tools | none |
| `mem-05` | Auto memory | What it saves, where, `/memory` | none |
| `mem-06` | Compaction | Auto-compaction, `/compact`, what survives | T |
| `mem-07` | Prompt caching | How Claude Code reuses a prefix, and what breaks it | S |
| `mem-08` | Project: a `CLAUDE.md` that earns its tokens | Measure, cut, compare | none |

## 3. Sessions

Come back to work, branch it and undo it.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `ses-01` | Resume and name sessions | `--continue`, `--resume`, the session picker | none |
| `ses-02` | Branching a session | Try two directions from one point | D |
| `ses-03` | Checkpoints and rewind | Esc Esc, `/rewind`, what a checkpoint cannot undo | T |
| `ses-04` | Where session data lives | Export, the data folder, clean-up | none |

## 4. Permissions and safety

Decide what runs without asking, and what never runs.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `perm-01` | How permission prompts work | Tools that ask, tools that do not | D |
| `perm-02` | Permission rules | Allow, ask and deny, rule syntax, wildcards | S |
| `perm-03` | Rules for each tool | Bash, Read and Edit, WebFetch, MCP, Agent | none |
| `perm-04` | Permission modes | default, acceptEdits, plan, auto, dontAsk, bypassPermissions | S |
| `perm-05` | Plan mode | Analyse before editing, approve a plan | none |
| `perm-06` | Auto mode | The classifier, what it blocks, when it falls back | D |
| `perm-07` | Working directories and trust | Extra directories, workspace trust | none |
| `perm-08` | Sandboxing | The Bash sandbox, file and network limits | D |
| `perm-09` | Security | Prompt injection, MCP and IDE security | none |
| `perm-10` | Project: a safe setup for a team repository | Rules, mode and sandbox, tested | none |

## 5. Settings

Where each setting lives and which one wins.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `set-01` | Settings files and scopes | User, project, local, managed | D |
| `set-02` | Precedence | Which value wins, lists that merge | S |
| `set-03` | The `.claude` directory | What each file and folder does | D |
| `set-04` | Models and effort | `/model`, effort levels, context size | none |
| `set-05` | Output styles | Built-in and custom styles | none |
| `set-06` | Status line | A script that shows session data | none |
| `set-07` | Costs and usage | `/cost`, `/usage`, using fewer tokens | none |

## 6. Skills and commands

Instructions that load only when they are needed.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `skl-01` | What a skill is | A folder with `SKILL.md`, loaded on demand | D |
| `skl-02` | Bundled skills | `/doctor` and the skills that ship with Claude Code | none |
| `skl-03` | Write your first skill | `SKILL.md`, a description that triggers | none |
| `skl-04` | Frontmatter | Allowed tools, who can invoke it, model | none |
| `skl-05` | Arguments and dynamic context | `$ARGUMENTS`, shell output inside a skill | none |
| `skl-06` | Supporting files | Scripts and references next to `SKILL.md` | none |
| `skl-07` | Skills that run in a subagent | Keeping the main context clean | none |
| `skl-08` | Project: a skill for your release checklist | Write, trigger, refine | none |

## 7. Hooks

Your own code at fixed points of the loop. Rules the model cannot skip.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `hook-01` | What hooks are | Deterministic code at lifecycle points | D |
| `hook-02` | The hook lifecycle | The order of events in one session and one turn | T |
| `hook-03` | Configuring a hook | Settings files, matchers, the `/hooks` menu | none |
| `hook-04` | Hook input | JSON on stdin, the common fields | none |
| `hook-05` | Exit codes | What 0, 2 and other codes do, and what Claude sees | S |
| `hook-06` | JSON output | Decisions, `additionalContext`, stopping the session | none |
| `hook-07` | `PreToolUse` | Allow, deny or ask before a tool runs | none |
| `hook-08` | `PostToolUse` | Format or test after an edit, `PostToolUseFailure` | none |
| `hook-09` | `UserPromptSubmit` and `SessionStart` | Add context, block a prompt | none |
| `hook-10` | `Stop` and `SubagentStop` | Keep working until a check passes | none |
| `hook-11` | Permission events | `PermissionRequest` and `PermissionDenied` | none |
| `hook-12` | Notification and session events | `Notification`, `SessionEnd`, `ConfigChange` | none |
| `hook-13` | Compaction and file events | `PreCompact`, `PostCompact`, `FileChanged`, `CwdChanged` | none |
| `hook-14` | Subagent, task and team events | `SubagentStart`, `TaskCreated`, `TaskCompleted`, `TeammateIdle` | none |
| `hook-15` | Worktree and model events | `WorktreeCreate`, `WorktreeRemove`, `PreModelSwitch` | none |
| `hook-16` | Prompt-based and HTTP hooks | A model or a server as the judge | none |
| `hook-17` | Hooks in skills and subagents | Hooks that live only while a skill or agent runs | none |
| `hook-18` | Debugging hooks | Finding why a hook did not fire or failed | none |
| `hook-19` | Project: a hook set for a repository | Format, test gate, secret guard | none |

## 8. Subagents

Give a side task its own context, and get a summary back.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `sub-01` | Why subagents | A fresh context, a summary back | T |
| `sub-02` | Built-in subagents | Explore, Plan, general-purpose | none |
| `sub-03` | Create a subagent | The file, where it lives | none |
| `sub-04` | Frontmatter | Tools, model, effort, hooks | none |
| `sub-05` | Delegation | Automatic and explicit | none |
| `sub-06` | Foreground and background | Waiting or working on | none |
| `sub-07` | Forks | Fork the conversation, watch and steer | D |
| `sub-08` | Isolation with worktrees | A subagent in its own checkout | none |
| `sub-09` | Project: a reviewer and a debugger | Two subagents for one bug | none |

## 9. MCP

Connect Claude Code to tools and data through the Model Context Protocol.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `mcp-01` | What MCP gives Claude Code | Tools, resources and prompts from a server | D |
| `mcp-02` | Add a server | HTTP, SSE, stdio and WebSocket servers | none |
| `mcp-03` | Scopes | Local, project and user, `.mcp.json` | none |
| `mcp-04` | Authentication | OAuth, headers, environment variables | none |
| `mcp-05` | Resources and prompts | `@` resources, MCP prompts as commands | none |
| `mcp-06` | Long and changing tools | Time limits, backgrounding, tool updates | none |
| `mcp-07` | Channels | Pushing events into a running session | none |
| `mcp-08` | MCP security | Which servers to trust | none |
| `mcp-09` | Project: connect GitHub and a database | Read issues, query data | none |

## 10. Plugins

Package skills, agents, hooks and servers to share them.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `plg-01` | What a plugin is | One package of commands, agents, hooks and servers | D |
| `plg-02` | Marketplaces and install scopes | Installing and trusting plugins | none |
| `plg-03` | Create a plugin | The manifest and the folder layout | none |
| `plg-04` | Plugin components | Skills, agents, hooks, MCP servers | none |
| `plg-05` | Publish and share | Your own marketplace | none |
| `plg-06` | Test plugins with evals | Checking a plugin does what it says | none |
| `plg-07` | Project: package your setup as a plugin | Move your skills and hooks into one plugin | none |

## 11. Parallel and long work

Several sessions at once, and work that runs while you are away.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `par-01` | Worktrees | One checkout per session | D |
| `par-02` | Agent view | Watching and managing many agents | none |
| `par-03` | Agent teams | A lead and teammates with a shared task list | S |
| `par-04` | Messaging other sessions | Sessions that talk to each other | none |
| `par-05` | Dynamic workflows | Scripts that fan out, verify and gather | none |
| `par-06` | `/goal` | Keep working until a condition holds | none |
| `par-07` | `/loop` and scheduled tasks | Repeating prompts, cron expressions | none |
| `par-08` | Routines | Scheduled cloud agents | none |
| `par-09` | Remote Control and cloud sessions | Continue from another device | none |
| `par-10` | Project: a team on one feature | Split, run, merge, verify | none |

## 12. Automation and CI

Claude Code without a person at the keyboard.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `auto-01` | Headless mode | `claude -p`, output formats | none |
| `auto-02` | Scripts and pipes | Claude Code inside shell scripts | none |
| `auto-03` | GitHub Actions | Mentions, automation mode, setup | none |
| `auto-04` | GitLab CI/CD | The same work in GitLab | none |
| `auto-05` | Code review | `/code-review`, Code Review on pull requests, ultrareview | none |
| `auto-06` | Shipping a pull request | `/ship`, PR Steward | none |
| `auto-07` | Security review | Finding vulnerabilities as code is written | none |
| `auto-08` | Monitoring usage | OpenTelemetry metrics and events | none |
| `auto-09` | Project: an action that reviews every pull request | Set up, test, tune | none |

## 13. Beyond the terminal

Claude Code in the browser, on the desktop and in your editor.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `ext-01` | Chrome | Testing pages in your own browser | none |
| `ext-02` | Computer use | Operating desktop apps, and the trust boundary | none |
| `ext-03` | The desktop app | Sessions, SSH, scheduled tasks | none |
| `ext-04` | IDE extensions | VS Code and JetBrains | none |
| `ext-05` | Artifacts | Sharing session output as a page | none |

## 14. Agent SDK

Build your own agent on the same loop Claude Code uses.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `sdk-01` | The agent loop in code | What one `query` call does | T |
| `sdk-02` | Quickstart | Python and TypeScript | none |
| `sdk-03` | Custom tools | Giving the agent your functions | none |
| `sdk-04` | Permissions and user input | Approvals inside your app | none |
| `sdk-05` | Hooks in the SDK | Intercepting the loop in code | none |
| `sdk-06` | Sessions | Resume, fork, store sessions elsewhere | none |
| `sdk-07` | Subagents, skills and MCP | The Claude Code features in the SDK | none |
| `sdk-08` | Structured output and streaming | Typed results, live output | none |
| `sdk-09` | Cost and observability | Tracking usage, OpenTelemetry | none |
| `sdk-10` | Hosting and secure deployment | Running agents for other people | none |
| `sdk-11` | Project: a review bot with the SDK | Tools, permissions, a session per pull request | none |
