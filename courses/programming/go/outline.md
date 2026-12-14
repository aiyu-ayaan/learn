# Go outline

107 lessons in 13 sections. Each ID is permanent: progress is stored against it, so a lesson can be renamed or moved but its ID never changes or gets reused.

Visual codes: D drawing, T trace, S simulator, C HyperFrames clip, none.

## 0. Getting started

Tools and the first program.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `start-01` | Installing Go | Toolchain, versions, editor support | D |
| `start-02` | Hello, world | `package main`, imports, `go run`, `go build` | D |
| `start-03` | Modules | `go.mod`, `go.sum`, adding a dependency | D |
| `start-04` | Reading compiler errors | Unused names, mismatched types | D |
| `start-05` | Formatting and vetting | `gofmt`, `go vet`, `go doc` | D |
| `start-06` | Printing | `fmt` verbs, `%v`, `%+v`, `%T` | S |
| `start-07` | Project: guessing game | Input, loops, random numbers | none |

## 1. Language basics

Enough to write small programs.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `bas-01` | Variables and zero values | `var`, `:=`, every type starts at zero | T |
| `bas-02` | Constants and `iota` | Untyped constants, enumerations | S |
| `bas-03` | Integers and overflow | Sizes, wrapping, conversion | S |
| `bas-04` | Floating point | Precision, comparison | S |
| `bas-05` | Strings, bytes and runes | UTF-8, indexing, ranging | S |
| `bas-06` | `if` and `switch` | Init statements, no fall-through, type-free switch | D |
| `bas-07` | `for` | Three forms, `range`, labels, per-loop variables | T |
| `bas-08` | Functions | Several results, named results, variadic | T |
| `bas-09` | `defer` | When it runs, argument evaluation, order | T |
| `bas-10` | Shadowing | `:=` in an inner block | T |
| `bas-11` | Project: unit converter | Functions, switches, arguments | none |

## 2. Values, pointers and slices

The centre of the course: when data is shared.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `mem-01` | Assignment copies | Structs and arrays by value | T C |
| `mem-02` | Pointers | `&`, `*`, `nil`, no arithmetic | T |
| `mem-03` | Passing values and pointers | What the caller sees | T |
| `mem-04` | Arrays | Length is part of the type | T |
| `mem-05` | What a slice is | Pointer, length, capacity | T C |
| `mem-06` | `append` and growth | When the array moves, spare capacity | S C |
| `mem-07` | Two slices, one array | The surprise of a shared tail | T |
| `mem-08` | `copy` and full slice expressions | Cutting the link | T |
| `mem-09` | Nil and empty slices | What works on each | D |
| `mem-10` | Keeping a large array alive | A small slice of a big buffer | S |
| `mem-11` | Stack, heap and escape analysis | Where a value lives, `-gcflags=-m` | D S |
| `mem-12` | Garbage collection | Reachability, pauses, `GOGC` | S C |
| `mem-13` | Project: ring buffer | Slices, indexes, tests | S |

## 3. Maps and collections

Looking things up.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `map-01` | Maps | Creating, reading, the `ok` form, `nil` maps | T |
| `map-02` | How a map works | Hashing, groups, growth, random order | S C |
| `map-03` | Maps share | Passing a map, `clone` | T |
| `map-04` | Sets and counters | `map[T]struct{}`, zero values at work | S |
| `map-05` | `slices` and `maps` packages | Sort, search, compare | S |
| `map-06` | Project: word counter | Reading, counting, sorting | none |

## 4. Structs, methods and interfaces

Behaviour without inheritance.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `type-01` | Structs | Fields, literals, layout, padding | S |
| `type-02` | Methods | Value and pointer receivers | T |
| `type-03` | Method sets | Which type has which methods | S |
| `type-04` | Embedding | Promotion, not inheritance | D |
| `type-05` | Interfaces | Satisfied without saying so | D |
| `type-06` | Inside an interface value | Type and data words | T C |
| `type-07` | The nil interface trap | A nil pointer that is not nil | T |
| `type-08` | Type assertions and switches | The `ok` form, `any` | S |
| `type-09` | Small interfaces | `Stringer`, `error`, `io.Reader` | D |
| `type-10` | Comparison | What can be compared, map keys, panics | S |
| `type-11` | Project: shapes and reports | Interfaces, formatting, tests | none |

## 5. Errors

Failure as a value.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `err-01` | Errors are values | Returning, checking, adding context | D |
| `err-02` | Wrapping | `%w`, `errors.Is`, `errors.As` | S |
| `err-03` | Your own error types | Sentinels, structs, when to use each | D |
| `err-04` | `panic` and `recover` | Unwinding, defers, when to panic | T |
| `err-05` | Cleaning up | `defer` with errors, closing files | T |

## 6. Generics and iterators

One function for many types.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `gen-01` | Type parameters | Constraints, inference | D |
| `gen-02` | Type sets | `~int`, `comparable`, `cmp.Ordered` | S |
| `gen-03` | Generic types | A typed stack, limits | D |
| `gen-04` | Range over functions | Iterators, `yield`, early stop | T |
| `gen-05` | Generics or interfaces | Choosing | D |

## 7. Packages and projects

Organising code.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `pkg-01` | Packages | Names, exported identifiers, `internal` | D |
| `pkg-02` | Initialisation | Order of variables and `init` | S |
| `pkg-03` | Project layout | `cmd`, small packages, import cycles | D |
| `pkg-04` | Versions | Semantic import versions, minimal selection | S |
| `pkg-05` | Build tags and cross-compiling | `GOOS`, `GOARCH`, embedding files | D |
| `pkg-06` | Documentation | Comments, examples that are tested | none |

## 8. Goroutines and channels

Concurrency you can draw.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `conc-01` | Goroutines | Starting, finishing, `main` does not wait | S C |
| `conc-02` | `WaitGroup` | Waiting for many | S |
| `conc-03` | Channels | Sending, receiving, blocking | S C |
| `conc-04` | Buffered channels | Capacity, what it hides | S |
| `conc-05` | Closing and ranging | Who closes, reading after close | S |
| `conc-06` | `select` | Several channels, timeouts, default | S |
| `conc-07` | Data races | The race detector, what can go wrong | S |
| `conc-08` | Mutexes | `Mutex`, `RWMutex`, copying a lock | S |
| `conc-09` | Atomics and `Once` | Counters, lazy values | S |
| `conc-10` | Deadlock | Cycles, nil channels, the run-time report | S |
| `conc-11` | Goroutine leaks | A send nobody receives | S |
| `conc-12` | `context` | Cancellation, deadlines, values | S C |
| `conc-13` | Worker pools and pipelines | Fan out, fan in, limits | S |
| `conc-14` | The scheduler | Goroutines, threads, processors | S C |
| `conc-15` | The memory model | Happens before | D |
| `conc-16` | Project: web crawler | Limits, cancellation, no leaks | S |

## 9. Testing and diagnosis

Knowing that it works.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `test-01` | Tests | Tables, subtests, helpers | none |
| `test-02` | Benchmarks | `b.Loop`, allocations, comparing | S |
| `test-03` | Fuzzing | Finding inputs you did not imagine | S |
| `test-04` | Testing concurrent code | `synctest`, fake time | D |
| `test-05` | Fakes over mocks | Interfaces at the edge | D |
| `test-06` | Debugging and logging | Delve, `slog` | none |
| `test-07` | Profiling | CPU, heap, traces | D |

## 10. Files, network and data

The standard library at work.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `io-01` | Readers and writers | Composing streams, buffering | S C |
| `io-02` | Files | Reading, writing, atomic replacement | D |
| `io-03` | JSON | Tags, missing and zero, streaming | S |
| `io-04` | Time | Durations, zones, the layout string | S |
| `io-05` | HTTP client | Timeouts, closing bodies | D |
| `io-06` | HTTP server | Handlers, routing, middleware | S |
| `io-07` | Graceful shutdown | Signals, draining | S |
| `io-08` | TCP | Listening, one goroutine per connection | S |
| `io-09` | SQL | Pools, transactions, parameters | D |
| `io-10` | Command-line tools | `flag`, exit codes | none |
| `io-11` | Project: JSON API | Handlers, storage, tests | none |

## 11. Inside Go

What is under the surface.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `deep-01` | Reflection | `reflect`, its cost, struct tags | D |
| `deep-02` | `unsafe` and layout | Sizes, alignment, the rules | S |
| `deep-03` | cgo | Calling C, pointer rules | D |
| `deep-04` | Reading assembly | Inlining, bounds checks | D |
| `deep-05` | Tuning memory | Pools, preallocation, `GOMEMLIMIT` | S |

## 12. Capstones

Larger projects, each with checkpoints.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `cap-01` | Project: command-line task manager | Files, errors, tests | none |
| `cap-02` | Project: key-value store | Log, index, concurrent access | S |
| `cap-03` | Project: chat server | TCP, broadcast, shutdown | S |
| `cap-04` | Project: load balancer | Proxying, health checks | S |
