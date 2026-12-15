# Building with the Claude API outline

51 lessons in 9 sections. Each ID is permanent: progress is stored against it, so a lesson can be renamed or moved but its ID never changes or gets reused.

Visual codes: D drawing, T trace, S simulator, C HyperFrames clip, none.

The course is planned and not yet written. The site shows it as "Coming soon" until its first lesson exists. Each row follows a page in the sources of `course.yaml`. Commands and features change often: check each one against its page, and run it, before you write the lesson.

## 0. First calls

One request, one response, then a conversation.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `msg-01` | The Messages API | A request and its response | T |
| `msg-02` | Conversation turns | Sending the history back | none |
| `msg-03` | System prompts | Instructions for the whole conversation | none |
| `msg-04` | Stop reasons | Why an answer ended | none |
| `msg-05` | Streaming | Reading the answer as it arrives | none |
| `msg-06` | Counting tokens | Before you send | none |
| `msg-07` | Models and pricing | Model IDs, cost per token | none |
| `msg-08` | Project: a command-line chat | History, streaming, token count | none |

## 1. Input

More than text.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `in-01` | Images | Vision input | none |
| `in-02` | PDFs | Reading documents | none |
| `in-03` | The Files API | Upload once, use many times | none |
| `in-04` | Citations and search results | Answers that point to sources | none |

## 2. Tool use

Let the model ask your code to act.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `tool-01` | How tool use works | Definition, call, result, answer | T |
| `tool-02` | Defining tools | Names, descriptions, input schemas | none |
| `tool-03` | Handling tool calls | Running the call, sending the result | none |
| `tool-04` | Parallel tool use | Several calls in one turn | none |
| `tool-05` | Strict tool use | Inputs that always match the schema | none |
| `tool-06` | Server tools | Web search and code execution run by Anthropic | none |
| `tool-07` | Bash, text editor and computer use | Tools that act on a machine | none |
| `tool-08` | The memory tool | Saving notes between conversations | none |
| `tool-09` | Programmatic tool calling | Code that calls tools | none |
| `tool-10` | Tool search and tool context | Many tools without filling the context | none |
| `tool-11` | Project: a tool-using assistant | Three tools, one loop | none |

## 3. Context

Fit more in, pay less, and keep long conversations alive.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `ctx-01` | Context windows | Limits and what counts | S |
| `ctx-02` | Prompt caching | Cache breakpoints, hits and misses | S |
| `ctx-03` | Compaction | Summarising old turns on the server | none |
| `ctx-04` | Context editing | Clearing old tool results | none |
| `ctx-05` | Batch processing | Many requests at half the cost | none |

## 4. Thinking and effort

Let the model reason, and control how much.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `think-01` | Thinking | Thinking blocks, budgets | none |
| `think-02` | Effort | Per request and per message | none |
| `think-03` | Thinking with tools | Keeping thinking across tool calls | none |
| `think-04` | Fast mode and task budgets | Speed and spending limits | none |

## 5. Structured output

Answers your code can parse.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `out-01` | Structured outputs | JSON schemas | none |
| `out-02` | Refusals and fallback | When the model declines | none |

## 6. Skills and MCP

Reuse packaged knowledge and remote tools.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `ext-01` | Agent skills in the API | Skills sent with a request | none |
| `ext-02` | The MCP connector | Remote MCP servers from the API | none |
| `ext-03` | Remote MCP servers | Finding and trusting servers | none |

## 7. Managed Agents

Agents that Anthropic hosts and runs for you.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `mga-01` | What Managed Agents are | Agents, environments, sessions | none |
| `mga-02` | Quickstart | A first hosted agent | none |
| `mga-03` | Environments and sandboxes | Where the agent runs | none |
| `mga-04` | Sessions and events | Following a run as it happens | none |
| `mga-05` | Tools and permission policies | What a hosted agent may do | none |
| `mga-06` | Memory and files | State between sessions | none |
| `mga-07` | Multi-agent orchestration | Agents that call agents | none |
| `mga-08` | Scheduled deployments and webhooks | Agents that start themselves | none |
| `mga-09` | Secure deployment | Risks and monitoring | none |

## 8. Production

From a working script to a service people use.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `prod-01` | Choosing a model | Capability, speed and cost | none |
| `prod-02` | Cost and intelligence | Getting more for less | none |
| `prod-03` | Evals in production | Tests that keep running | none |
| `prod-04` | Claude on cloud platforms | Amazon Bedrock, Google Cloud, Microsoft Foundry | none |
| `prod-05` | Project: ship an agent | From script to service | none |
