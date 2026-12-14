# Java outline

121 lessons in 15 sections. Each ID is permanent: progress is stored against it, so a lesson can be renamed or moved but its ID never changes or gets reused.

Visual codes: D drawing, T trace, S simulator, C HyperFrames clip, none.

## 0. Getting started

Tools and the first program.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `start-01` | Installing a JDK | Versions, long-term support, vendors | D |
| `start-02` | Hello, world | `main`, compact source files, `IO.println` | D |
| `start-03` | From source to running code | `javac`, class files, the JVM | D C |
| `start-04` | Reading errors | Compile errors, exceptions, stack traces | D |
| `start-05` | jshell and an editor | Trying one line at a time | none |
| `start-06` | Printing and formatting | `printf`, `formatted`, text blocks | S |
| `start-07` | Project: guessing game | Input, loops, random numbers | none |

## 1. Language basics

Enough to write small programs.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `bas-01` | Variables and `var` | Declaring, inference, `final` | T |
| `bas-02` | Primitive types | Sizes, ranges, defaults | S |
| `bas-03` | Integer arithmetic | Overflow, division, `Math.addExact` | S |
| `bas-04` | Floating point and `BigDecimal` | Precision, money | S |
| `bas-05` | Casting and promotion | Widening, narrowing, `byte` surprises | S |
| `bas-06` | `char` and Unicode | UTF-16 units, code points | S |
| `bas-07` | Operators | Short circuit, bit shifts, precedence | S |
| `bas-08` | `if` and `switch` expressions | Arrows, `yield`, exhaustiveness | D |
| `bas-09` | Loops | `for`, enhanced `for`, `while`, labels | T |
| `bas-10` | Methods | Parameters, return, overloading, varargs | T |
| `bas-11` | Project: unit converter | Methods, switches, formatting | none |

## 2. Objects and references

The centre of the course: what a variable holds.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `ref-01` | Values and references | Primitive slots and reference slots | T C |
| `ref-02` | Assignment shares objects | `b = a` with an array | T |
| `ref-03` | `null` | The missing object, helpful exception messages | T |
| `ref-04` | `==` and `equals` | Identity against equality | S |
| `ref-05` | Passing arguments | Always by value, even references | T |
| `ref-06` | Strings are immutable | The pool, `+`, `StringBuilder` | T |
| `ref-07` | Boxing | `Integer` caching, `null` unboxing | S |
| `ref-08` | Arrays | Length, defaults, arrays of references | T |
| `ref-09` | Copies | Shallow, deep, defensive | T |
| `ref-10` | Stack and heap | Frames, objects, where a local lives | T C |
| `ref-11` | Garbage collection | Reachability, young and old | S C |

## 3. Classes

Your own types.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `cls-01` | Fields, methods, constructors | `this`, order of initialisation | T |
| `cls-02` | Encapsulation | Access levels, invariants | D |
| `cls-03` | Static members | One per class, initialisation | T |
| `cls-04` | Records | Data carriers, compact constructors | D |
| `cls-05` | Enums | Constants with behaviour, `EnumMap` | D |
| `cls-06` | `toString`, `equals`, `hashCode` | The contract, broken keys | S |
| `cls-07` | Immutability | `final`, unmodifiable copies | D |
| `cls-08` | Nested and inner classes | The hidden outer reference | T |
| `cls-09` | Packages | Names, imports, access | D |
| `cls-10` | Project: bank ledger | Records, invariants, tests | none |

## 4. Inheritance and interfaces

Many types behind one name.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `poly-01` | Inheritance | `extends`, `super`, construction order | D |
| `poly-02` | Overriding and dynamic dispatch | Which method runs | T C |
| `poly-03` | Abstract classes | Partial implementations | D |
| `poly-04` | Interfaces | Default, static and private methods | D |
| `poly-05` | Sealed types | A closed set of cases | D |
| `poly-06` | Pattern matching | `instanceof`, record patterns, guards | S |
| `poly-07` | Composition or inheritance | Choosing | D |
| `poly-08` | Project: expression evaluator | Sealed types, patterns | S |

## 5. Generics

Types with parameters.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `gen-01` | Generic classes and methods | Type parameters, inference | D |
| `gen-02` | Bounds and wildcards | Producer extends, consumer super | S |
| `gen-03` | Type erasure | What is left at run time | D C |
| `gen-04` | Arrays and generics | Covariant arrays, heap pollution | S |

## 6. Collections

Storing many objects.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `coll-01` | How `ArrayList` grows | Backing array, capacity | S C |
| `coll-02` | `LinkedList` and `ArrayDeque` | Nodes against arrays | S |
| `coll-03` | How `HashMap` works | Buckets, collisions, trees, resizing | S C |
| `coll-04` | `TreeMap` and sorted collections | Order, ranges | S |
| `coll-05` | Sets | Uniqueness by `equals` | S |
| `coll-06` | Iterating safely | `ConcurrentModificationException` | T |
| `coll-07` | Immutable and unmodifiable | `List.of`, views, copies | T |
| `coll-08` | Sorting | `Comparable`, `Comparator`, chaining | S |
| `coll-09` | Choosing a collection | Cost of each operation | S |
| `coll-10` | Project: word counter | Maps, sorting, text | none |

## 7. Lambdas and streams

Behaviour as a value.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `fun-01` | Lambdas | Functional interfaces, effectively final captures | T |
| `fun-02` | Method references | Four forms | D |
| `fun-03` | Functional interfaces | `Function`, `Predicate`, `Supplier`, composing | D |
| `fun-04` | Streams are lazy | Nothing runs until the end | S C |
| `fun-05` | Intermediate operations | `map`, `filter`, `flatMap`, `gather` | S |
| `fun-06` | Collectors | Grouping, partitioning, joining | S |
| `fun-07` | `Optional` | Returning absence, not storing it | S |
| `fun-08` | Parallel streams | When they help, when they break | S |
| `fun-09` | Project: sales report | Grouping, totals, records | none |

## 8. Errors and resources

Failing clearly and cleaning up.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `err-01` | Exceptions | Throwing, unwinding, catching | T |
| `err-02` | Checked and unchecked | What callers must handle | D |
| `err-03` | `try` with resources | Closing order, suppressed exceptions | T |
| `err-04` | Your own exceptions | Causes, messages, translation | none |
| `err-05` | Returning from `finally` | How an exception gets lost | T |

## 9. Projects and tests

From one file to many.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `tool-01` | Build tools | Maven, Gradle, dependencies | D |
| `tool-02` | Modules | `module-info`, exports, services | D |
| `tool-03` | Tests with JUnit | Parameters, lifecycle | none |
| `tool-04` | Test doubles | Fakes, Mockito | D |
| `tool-05` | Debugging | Breakpoints, thread dumps | none |
| `tool-06` | Logging | Levels, structured messages | none |
| `tool-07` | Annotations | Reading, writing, processors | D |
| `tool-08` | Packaging | Jars, `jlink`, `jpackage` | D |

## 10. Files, network and data

The standard library at work.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `io-01` | Files and paths | `Path`, `Files`, encodings | D |
| `io-02` | Streams of bytes and text | Buffering, readers, decorators | S |
| `io-03` | Dates and times | `Instant`, `LocalDate`, zones | S |
| `io-04` | HTTP client | Requests, async, timeouts | D |
| `io-05` | JSON | Mapping to records | S |
| `io-06` | JDBC | Connections, parameters, transactions | D |
| `io-07` | Project: feed reader | HTTP, parsing, storage | none |

## 11. Concurrency

Many threads, one heap.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `conc-01` | Threads | Starting, joining, interleaving | S C |
| `conc-02` | Races and `synchronized` | Lost updates, monitors | S |
| `conc-03` | Visibility | `volatile`, happens before | S C |
| `conc-04` | Locks and conditions | `ReentrantLock`, fairness | S |
| `conc-05` | Atomics | Counters, compare and set | S |
| `conc-06` | Concurrent collections | `ConcurrentHashMap`, queues | S |
| `conc-07` | Executors and futures | Pools, results, shutdown | S |
| `conc-08` | `CompletableFuture` | Chaining, combining, errors | S |
| `conc-09` | Virtual threads | Cheap blocking, pinning | S C |
| `conc-10` | Structured concurrency | Scopes, cancellation | S |
| `conc-11` | Deadlock | Lock order, finding one | S |
| `conc-12` | Project: web crawler | Limits, cancellation, shared state | S |

## 12. Inside the JVM

What runs your code.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `jvm-01` | Class loading | When a class starts to exist | S |
| `jvm-02` | Bytecode | The operand stack, `javap` | S |
| `jvm-03` | The JIT | Warm-up, inlining, deoptimisation | S C |
| `jvm-04` | Object layout | Headers, compressed references | S |
| `jvm-05` | Garbage collectors | G1, ZGC, choosing | S |
| `jvm-06` | Memory leaks | Heap dumps, forgotten listeners | S |
| `jvm-07` | Benchmarking | JMH, misleading numbers | S |
| `jvm-08` | Reflection and method handles | What frameworks do | D |
| `jvm-09` | Native code | Foreign functions and memory | D |

## 13. Services

A small backend.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `web-01` | HTTP servers | Requests, threads, routes | D |
| `web-02` | Dependency injection | Wiring by hand, then a container | D |
| `web-03` | A REST API | Validation, errors, status codes | S |
| `web-04` | Persistence | Mapping objects to tables, the N+1 query | S |
| `web-05` | Security basics | Passwords, sessions, injection | D |
| `web-06` | Running in production | Configuration, health, metrics | D |

## 14. Capstones

Larger projects, each with checkpoints.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `cap-01` | Project: command-line task manager | Files, errors, tests | none |
| `cap-02` | Project: booking service | API, database, concurrency | none |
| `cap-03` | Project: chat server | Virtual threads, broadcast | S |
| `cap-04` | Project: small interpreter | Tokens, a tree, evaluation | S |
