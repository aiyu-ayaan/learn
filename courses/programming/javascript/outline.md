# JavaScript outline

110 lessons in 14 sections. Each ID is permanent: progress is stored against it, so a lesson can be renamed or moved but its ID never changes or gets reused.

Visual codes: D drawing, T trace, S simulator, C HyperFrames clip, none.

## 0. Getting started

Run JavaScript in a browser and on your computer.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `start-01` | Where JavaScript runs | Browsers, Node, engines | D |
| `start-02` | The console and scripts | `console.log`, script tags, running a file | D |
| `start-03` | Reading an error | Error types, stack traces, line numbers | D |
| `start-04` | Modules, strict mode and semicolons | What modern files turn on for you | D |
| `start-05` | npm and `package.json` | Installing, scripts, lock files | D |
| `start-06` | Project: tip calculator | Input, maths, output | none |

## 1. Values and references

The centre of the course: what a variable holds.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `val-01` | Variables | `let`, `const`, why not `var` | T |
| `val-02` | Primitives and objects | What is copied and what is shared | T C |
| `val-03` | Assignment shares objects | `const b = a` with an array | T |
| `val-04` | `const` does not freeze | Binding against contents, `Object.freeze` | T |
| `val-05` | Equality | `===`, `==`, `Object.is`, comparing objects | S |
| `val-06` | Passing arguments | Changing a parameter, changing its object | T |
| `val-07` | Shallow and deep copies | Spread, `structuredClone`, nested objects | T |
| `val-08` | Garbage collection | Reachability, what keeps an object alive | S C |

## 2. Types and conversion

The built-in values and how they turn into each other.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `type-01` | Numbers | Floating point, safe integers, `NaN`, rounding | S |
| `type-02` | `BigInt` | Whole numbers of any size | S |
| `type-03` | Strings and Unicode | UTF-16 units, code points, emoji length | S |
| `type-04` | Template literals | Interpolation, several lines, tags | S |
| `type-05` | Truthy and falsy | `&&`, `\|\|`, `??`, `?.` | S |
| `type-06` | `null` and `undefined` | Where each one comes from | D |
| `type-07` | Coercion | `+`, comparison, `toString`, `valueOf` | S |
| `type-08` | `typeof` and checking types | Arrays, `null`, reliable checks | S |
| `type-09` | Symbols | Unique keys, well-known symbols | D |

## 3. Control flow

Choosing and repeating.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `flow-01` | `if`, ternary and `switch` | Fall-through, early return | D |
| `flow-02` | `for`, `while`, labels | Counters, `break`, `continue` | T |
| `flow-03` | `for...of` and `for...in` | Values against keys | T |
| `flow-04` | `try`, `catch`, `finally` | Throwing, unwinding, order | T |
| `flow-05` | Destructuring | Objects, arrays, defaults, rest | S |
| `flow-06` | Project: quiz game | State, loops, scoring | none |

## 4. Functions and scope

How a call finds its variables.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `func-01` | The call stack | Frames, return, stack overflow | T |
| `func-02` | Declarations, expressions and arrows | Hoisting, syntax, when to use each | D |
| `func-03` | Parameters | Defaults, rest, spread | S |
| `func-04` | Scope | Block, function, module, global | S |
| `func-05` | The temporal dead zone | Using `let` too early | T |
| `func-06` | Closures | What stays alive after a return | T C |
| `func-07` | The loop and closure trap | `var` against `let` in a loop | T |
| `func-08` | `this` | Four rules, arrows, lost methods | S |
| `func-09` | `call`, `apply`, `bind` | Choosing `this` yourself | S |
| `func-10` | Higher-order functions | Functions in, functions out | D |
| `func-11` | Project: memoise and debounce | Closures doing useful work | S |

## 5. Arrays and collections

Storing many values.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `arr-01` | Arrays | Length, holes, references | T |
| `arr-02` | Adding and removing | `push`, `splice`, cost of `shift` | S |
| `arr-03` | `map`, `filter`, `reduce` | One step at a time | S |
| `arr-04` | Sorting | Comparators, default order, stability, `toSorted` | S |
| `arr-05` | Searching | `find`, `includes`, `some`, `every` | S |
| `arr-06` | Changing or copying methods | Which methods change the array | S |
| `arr-07` | `Map` and `Set` | Keys of any type, order | S |
| `arr-08` | `WeakMap` and `WeakRef` | Data that does not keep objects alive | D |
| `arr-09` | Typed arrays | Bytes, views, buffers | S |
| `arr-10` | Project: shopping basket | Grouping, totals, no accidental changes | none |

## 6. Objects and prototypes

How objects share behaviour.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `obj-01` | Objects | Properties, shorthand, computed keys | D |
| `obj-02` | Property lookup and prototypes | The chain, shadowing | S C |
| `obj-03` | Getters, setters and descriptors | Writable, enumerable, configurable | S |
| `obj-04` | Classes | Constructors, methods, fields | T |
| `obj-05` | Classes are prototypes | What the syntax creates | D |
| `obj-06` | Inheritance and `super` | `extends`, overriding | D |
| `obj-07` | Private fields and static members | `#name`, static blocks | D |
| `obj-08` | Composition | Small functions and objects instead of deep trees | D |
| `obj-09` | JSON | What survives, revivers, cycles | S |
| `obj-10` | Proxies and `Reflect` | Watching an object | S |

## 7. Iterators and generators

Values made one at a time.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `iter-01` | The iterator protocol | `Symbol.iterator`, `next`, `done` | T |
| `iter-02` | Generators | `yield`, pausing a function | T |
| `iter-03` | Iterator helpers and laziness | `take`, `map`, work not done | S |
| `iter-04` | Async iteration | `for await`, streams | S |

## 8. Asynchronous JavaScript

One thread that never waits.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `async-01` | The event loop | Stack, task queue, rendering | S C |
| `async-02` | Timers | `setTimeout` is a minimum, not a promise | S |
| `async-03` | Callbacks | Order, errors, nesting | D |
| `async-04` | Promises | States, `then`, chains | S C |
| `async-05` | Microtasks | Why promises run before timers | S |
| `async-06` | `async` and `await` | A function that pauses | S |
| `async-07` | Errors in async code | Rejections, `try`, forgotten `await` | S |
| `async-08` | Running together | `all`, `allSettled`, `race`, `any` | S |
| `async-09` | Cancellation | `AbortController`, timeouts | S |
| `async-10` | Races in one thread | Out-of-order responses | S |
| `async-11` | Workers | Real parallelism, messages, shared memory | S |
| `async-12` | Project: search as you type | Debounce, cancel, show the latest | S |

## 9. The browser

Pages that respond.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `dom-01` | The DOM tree | Nodes, elements, querying | D |
| `dom-02` | Changing the page | Creating, updating, safe text against HTML | S |
| `dom-03` | Events | Listening, bubbling, capturing, delegation | S C |
| `dom-04` | Forms | Values, validation, submission | S |
| `dom-05` | Style and layout | Classes, reflow, smooth animation | S |
| `dom-06` | Fetch | Requests, JSON, status, errors | D |
| `dom-07` | Storage | `localStorage`, cookies, IndexedDB | D |
| `dom-08` | URLs and history | Parameters, navigation without reload | D |
| `dom-09` | Origins and security | Same origin, CORS, script injection | D |
| `dom-10` | Accessible widgets | Focus, keyboard, roles | S |
| `dom-11` | Project: note-taking page | DOM, events, storage | none |

## 10. Modules and tools

From files to a shipped site.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `mod-01` | ES modules | Exports, live bindings, one evaluation | T |
| `mod-02` | Circular imports | Order of evaluation | T |
| `mod-03` | CommonJS and ES modules | `require`, `import`, mixing | D |
| `mod-04` | Bundlers | Graphs, tree shaking, splitting | S |
| `mod-05` | Formatting and linting | Rules that find real bugs | none |
| `mod-06` | Testing | Units, the DOM, fake timers | none |
| `mod-07` | Debugging | Breakpoints, the network panel, source maps | none |
| `mod-08` | Performance and leaks | Profiles, detached nodes, forgotten listeners | S |

## 11. TypeScript

Types on top of JavaScript.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `ts-01` | Why types | Structural types, erasure | D |
| `ts-02` | Unions and narrowing | Control flow analysis, discriminated unions | S |
| `ts-03` | Generics | Inference, constraints | S |
| `ts-04` | `unknown`, `any`, `never` | Safe edges | D |
| `ts-05` | Mapped and conditional types | Types computed from types | S |
| `ts-06` | Checking data at the border | Why a type is not a check | D |

## 12. Node

JavaScript on a server.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `node-01` | Files and paths | Promises API, streams | D |
| `node-02` | Streams | Chunks, backpressure | S |
| `node-03` | An HTTP server | Requests, routes, errors | D |
| `node-04` | Processes and environment | Arguments, variables, signals | none |
| `node-05` | Project: link shortener | Server, storage, tests | none |

## 13. Capstones

Larger projects, each with checkpoints.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `cap-01` | Project: kanban board | Drag with keyboard support, storage | none |
| `cap-02` | Project: chat | WebSockets, reconnecting | S |
| `cap-03` | Project: tiny UI framework | Signals, rendering | S |
| `cap-04` | Project: small interpreter | Tokens, a tree, evaluation | S |
