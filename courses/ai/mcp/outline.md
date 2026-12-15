# Model Context Protocol outline

25 lessons in 6 sections. Each ID is permanent: progress is stored against it, so a lesson can be renamed or moved but its ID never changes or gets reused.

Visual codes: D drawing, T trace, S simulator, C HyperFrames clip, none.

The course is planned and not yet written. The site shows it as "Coming soon" until its first lesson exists. Each row follows a page in the sources of `course.yaml`. Commands and features change often: check each one against its page, and run it, before you write the lesson.

## 0. Concepts

One protocol between agents and the things they use.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `con-01` | What MCP solves | Many agents, many tools, one protocol | D |
| `con-02` | Hosts, clients and servers | Who talks to whom | D |
| `con-03` | The lifecycle | Initialise, work, shut down | T |
| `con-04` | Transports | stdio and Streamable HTTP | D |
| `con-05` | Versions | How the protocol changes | none |

## 1. Server features

What a server offers an agent.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `srv-01` | Tools | Actions the model can call | none |
| `srv-02` | Resources | Data the host can read | none |
| `srv-03` | Prompts | Templates a user can pick | none |
| `srv-04` | Completion, logging and pagination | Smaller server features | none |
| `srv-05` | Project: a notes server | Search and read, nothing that writes | none |

## 2. Client features

What a client offers back to a server.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `cli-01` | Roots | Which folders a server may use | none |
| `cli-02` | Sampling | A server asking the model a question | none |
| `cli-03` | Elicitation | A server asking the user a question | none |

## 3. Utilities

Long-running work and keeping connections healthy.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `utl-01` | Progress and cancellation | Reporting and stopping work | none |
| `utl-02` | Tasks | Work that outlives one request | none |
| `utl-03` | Ping | Checking the other side is alive | none |

## 4. Building

Servers and clients with the official SDKs.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `dev-01` | Build a server | One tool with an SDK | none |
| `dev-02` | Build a client | Connecting to a server from code | none |
| `dev-03` | The Inspector | Testing a server by hand | none |
| `dev-04` | Debugging | Logs and common failures | none |
| `dev-05` | Local and remote servers | Connecting both kinds | none |
| `dev-06` | MCP Apps | Interfaces a server can show | none |

## 5. Security

Who may call a server, and what it may do.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `sec-01` | Authorization | OAuth for remote servers | D |
| `sec-02` | Security best practices | Risks and how to reduce them | none |
| `sec-03` | Project: a remote server with authorization | Build, protect, connect | none |
