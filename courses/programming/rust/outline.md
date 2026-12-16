# Rust outline

240 lessons in 20 units. Each ID is permanent: progress is stored against it, so a lesson can be renamed or moved but its ID never changes or gets reused.

**Visual codes.** Every lesson also has runnable code and at least one check, so those are not listed.

| Code | Meaning | Lessons |
| --- | --- | --- |
| D | Drawing: static or lightly interactive diagram | 75 |
| T | Trace: step through real memory state, line by line | 46 |
| S | Simulator: change an input and watch the result | 87 |
| C | Clip: short narrated-by-text HyperFrames explainer | 29 |
| none | Code and checks are enough; a picture would add nothing | 38 |

Some lessons carry two or three codes. "None" is a deliberate choice. The brief asks for drawings and animation where needed.

**Order.** Units 0 to 9 are sequential. After unit 9, units 10 to 13 can be taken in any order. Unit 15 needs 14, and unit 17 needs 11.

**Fast path.** For someone who already programs: 1, 2 (skim), 3, 4, 7, 8, 9, 10, then whatever the job needs.

## 0. Foundations

Language-neutral ideas, for someone who has never programmed. Anyone else can skip them.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `fnd-01` | What a program is | Source, compiler, machine code, process | C D |
| `fnd-02` | Bits, bytes and number bases | Binary, hex, byte order | S |
| `fnd-03` | Memory is a row of addressed bytes | Address, value, size | D S |
| `fnd-04` | The stack | Call frames, locals, push and pop | T C |
| `fnd-05` | The heap | Requesting and returning memory, why it exists | T C |
| `fnd-06` | Compile time and run time | What is known when, compiled and interpreted languages | D |
| `fnd-07` | Reading a compiler error | Code, span, label, help text | D |

## 1. Getting started

Tools and the first running program.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `start-01` | Installing Rust | rustup, toolchains, channels, updating | D |
| `start-02` | Hello, world | `fn main`, macros against functions, `rustc` | D |
| `start-03` | Cargo | new, check, build, run, `Cargo.toml`, `target/` | D |
| `start-04` | Comments and doc comments | `//`, `/* */`, `///`, `//!` | none |
| `start-05` | Printing and formatting | `println!`, `{}`, `{:?}`, width, precision, `format!` | S |
| `start-06` | Daily tools | rustfmt, Clippy, rust-analyzer, `cargo doc --open` | D |
| `start-07` | Project: guessing game | Input, parsing, loop, a first dependency | none |

## 2. Language basics

Everything needed to write small programs.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `bas-01` | Variables and `mut` | Binding, immutability, declare first | T |
| `bas-02` | Scope and shadowing | Blocks, freezing by shadowing | T |
| `bas-03` | `const` and `static` | Where each one lives | D |
| `bas-04` | Integers | Widths, literals, overflow, wrapping and checked maths, 128-bit | S |
| `bas-05` | Floating point | Precision, NaN, comparison | S |
| `bas-06` | `bool` and `char` | One byte, four bytes, Unicode scalar values | D |
| `bas-07` | Operators and precedence | Arithmetic, logic, bit operations, lazy booleans | S |
| `bas-08` | Tuples and unit | Destructuring, `()` | T |
| `bas-09` | Arrays | Fixed length, indexing, bounds checks | T |
| `bas-10` | Types, inference and aliases | Annotations, turbofish, `type`, `_` | D |
| `bas-11` | Casting with `as` | Truncation, sign extension, saturation | S |
| `bas-12` | Statements and expressions | Blocks return values, the semicolon | D |
| `bas-13` | Functions | Parameters, return values, frames | T |
| `bas-14` | `if` and `else` | As an expression | D |
| `bas-15` | `loop` | Labels, `break` with a value, `continue` | T |
| `bas-16` | `while` | Condition loops | T |
| `bas-17` | `for` and ranges | `..`, `..=`, iterating an array | T |
| `bas-18` | Names, keywords and tokens | Identifiers, raw identifiers, whitespace, literals | none |
| `bas-19` | Project: small converters | Temperature, Fibonacci, FizzBuzz | none |

## 3. Ownership and borrowing

The centre of the course. It gets the most visual work.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `own-01` | A `String` in memory | Pointer, length, capacity | T C |
| `own-02` | One owner, one scope | Drop at the closing brace | T |
| `own-03` | Move | What is copied, what becomes unusable, E0382 | T C |
| `own-04` | `Copy` and `Clone` | Stack copy, deep copy, when cloning is fine | T |
| `own-05` | Ownership through functions | Passing in, returning out | T |
| `own-06` | Shared references | `&T`, many readers | T C |
| `own-07` | Mutable references | `&mut T`, one writer | T C |
| `own-08` | Aliasing or mutation, never both | `Vec` reallocation as the reason, E0502 | T C S |
| `own-09` | How the borrow checker thinks | Read, write and own permissions, last use, non-lexical lifetimes | D S |
| `own-10` | Reborrowing | `&mut *x`, two-phase borrows, freezing | T |
| `own-11` | Dangling references | Returning a reference to a local, E0515 | T |
| `own-12` | Slices and `&str` | Pointer plus length, string literals | T |
| `own-13` | Partial moves and split borrows | Fields, `split_at_mut` | T |
| `own-14` | Fixing common borrow errors | Shorten the borrow, clone, use an index, restructure | S |
| `own-15` | Drop order and temporaries | Destructor order, temporary scopes, the 2024 edition rules | T |
| `own-16` | Project: text tools | First word, longest line, in-place edit | none |

## 4. Structs, enums and patterns

Modelling data.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `typ-01` | Structs | Fields, update syntax, layout | T |
| `typ-02` | Tuple and unit structs, newtype | Meaning without cost | D |
| `typ-03` | Methods and associated functions | `self`, `&self`, `&mut self`, `Self` | T |
| `typ-04` | Enums that carry data | Variants, constructors, C-like enums | D |
| `typ-05` | How an enum is stored | Tag, largest variant, niche optimisation | S |
| `typ-06` | `Option` | No null, `Some`, `None` | T |
| `typ-07` | `match` | Exhaustiveness, arms, guards | D S |
| `typ-08` | Short forms | `if let`, `while let`, `let else`, let chains, `if let` guards | D |
| `typ-09` | Where patterns appear | Refutable and irrefutable | D |
| `typ-10` | Pattern syntax | Ranges, `\|`, `@`, `..`, nested, slices, `_` | S |
| `typ-11` | Binding modes | `ref`, `&`, match ergonomics | D |
| `typ-12` | Deriving behaviour | `Debug`, `Clone`, `PartialEq` and the rest | none |
| `typ-13` | Project: vending machine | Enum state machine | S |

## 5. Modules, crates and Cargo

Organising and shipping code.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `mod-01` | Packages and crates | Binary, library, crate root, `extern crate` | D |
| `mod-02` | Modules | The module tree | D |
| `mod-03` | Paths and `use` | `crate`, `self`, `super`, re-export, renaming | S |
| `mod-04` | Visibility | `pub`, `pub(crate)`, private fields | S |
| `mod-05` | Modules in files | `mod.rs` and the newer layout | D |
| `mod-06` | Namespaces, preludes and name resolution | Why two items can share a name | D |
| `mod-07` | Dependencies | Semver, `Cargo.lock`, resolver, cooldown, unused dependencies | S |
| `mod-08` | Features and conditional compilation | `cfg`, `cfg_attr`, `cfg_select!` | S |
| `mod-09` | Workspaces | Shared lock file and target directory | D |
| `mod-10` | Build profiles | dev, release, LTO, opt-level | D |
| `mod-11` | Documentation | rustdoc, examples, doc tests | none |
| `mod-12` | Publishing and extending Cargo | crates.io, yanking, `cargo install`, subcommands | none |
| `mod-13` | Build scripts | `build.rs`, linking hints | D |
| `mod-14` | Editions | 2015 to 2024, migration | D |
| `mod-15` | Attributes | Outer, inner, lints, `must_use`, `inline`, limits | none |
| `mod-16` | Cargo configuration and build speed | `config.toml`, environment variables, build cache, timings, workspace lints | D |
| `mod-17` | Overrides, vendoring and registries | `[patch]`, offline builds, private registries, `cargo metadata` | D |

## 6. Collections and text

The standard containers and how they grow.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `col-01` | `Vec` growth | Length, capacity, reallocation | T S C |
| `col-02` | Working with `Vec` | Insert, remove, drain, retain, sort, chunks | S |
| `col-03` | UTF-8 | Bytes, scalar values, graphemes, why `s[0]` is refused | S |
| `col-04` | Working with `String` | Building, splitting, parsing, formatting | T |
| `col-05` | `HashMap` | Hashing, buckets, ownership of keys | S C |
| `col-06` | Entry API and custom keys | `or_insert`, `Hash` with `Eq`, hashers | S |
| `col-07` | Sets and ordered maps | `HashSet`, `BTreeMap`, `BTreeSet` | S |
| `col-08` | Queues, heaps and lists | `VecDeque`, `BinaryHeap`, `LinkedList` | S |
| `col-09` | Choosing a collection | Cost comparison | S |
| `col-10` | Other string types | Byte strings, `OsString`, `CString`, ASCII | D |
| `col-11` | Project: word counter | Maps, sorting, text | none |

## 7. Error handling

Failure as a value.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `err-01` | `panic!` | Unwinding, abort, backtraces | T |
| `err-02` | `Result` | `Ok`, `Err`, matching | D |
| `err-03` | The `?` operator | Early return and conversion | T |
| `err-04` | Combinators | `map`, `and_then`, `ok_or`, `unwrap_or_else`, collecting results | S |
| `err-05` | Your own error types | `Error`, `Display`, enums, `Result` aliases | none |
| `err-06` | Wrapping and converting errors | `From`, `Box<dyn Error>`, `source` | D |
| `err-07` | Panic or `Result` | Contracts, prototypes, tests | D |
| `err-08` | Errors in applications | `main` returning `Result`, exit codes, `thiserror`, `anyhow` | none |

## 8. Generics and traits

Writing code for many types.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `gen-01` | Generic functions and types | Type parameters, `impl<T>` | D |
| `gen-02` | Monomorphisation | One source, many compiled copies | S C |
| `gen-03` | Defining and implementing traits | Shared behaviour | D |
| `gen-04` | Default methods and supertraits | Building on other traits | D |
| `gen-05` | Bounds and `where` | Multiple, conditional, `?Sized` | S |
| `gen-06` | Associated types and constants | Against type parameters | D |
| `gen-07` | `impl Trait` | Argument and return position, `use<..>` capture | D |
| `gen-08` | Trait objects | `dyn`, fat pointer, vtable | T C |
| `gen-09` | Dyn compatibility and upcasting | What may be a trait object | D |
| `gen-10` | Static or dynamic dispatch | Size, speed, flexibility | S |
| `gen-11` | Operator overloading | `Add`, `Index`, `Neg` | none |
| `gen-12` | Comparing, ordering, hashing, defaults | `PartialEq`, `Eq`, `Ord`, `Hash`, `Default` | S |
| `gen-13` | Conversion traits | `From`, `TryFrom`, `AsRef`, `Borrow`, `FromStr`, `ToOwned` | D |
| `gen-14` | Coherence | Orphan rule, blanket impls, newtype escape | D |
| `gen-15` | Naming the exact method | Fully qualified syntax | none |
| `gen-16` | Const generics | Arrays of any length, inferred arguments | S |
| `gen-17` | Phantom types and typestate | `PhantomData`, states in the type | S |
| `gen-18` | Objects and Rust | Encapsulation, composition, state pattern | D |
| `gen-19` | Project: shape renderer | Both dispatch styles, compared | none |

## 9. Lifetimes

Naming relationships between borrows.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `lif-01` | What a lifetime is | A region of code, not a duration | D S |
| `lif-02` | Annotating functions | `'a` relates inputs to outputs | S C |
| `lif-03` | Elision | The three rules | S |
| `lif-04` | Lifetimes in structs and methods | Holding a reference | T |
| `lif-05` | `'static` | Reference against bound | D |
| `lif-06` | Lifetime bounds | `T: 'a`, trait object defaults | D |
| `lif-07` | Subtyping and variance | Covariant, contravariant, invariant | S |
| `lif-08` | Higher-ranked bounds | `for<'a>` | D |
| `lif-09` | Limits of the borrow checker | Valid code it refuses, unbounded lifetimes, self-reference | D |

## 10. Closures and iterators

Functional tools.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `fun-01` | Closures | Syntax, inference, as arguments | T |
| `fun-02` | What a closure captures | By reference, by mutable reference, by move, seen in memory | T C |
| `fun-03` | `Fn`, `FnMut`, `FnOnce` | Which one is inferred | S |
| `fun-04` | Function items and pointers | `fn` type, returning closures, composition | D |
| `fun-05` | Iterators are lazy | `next`, nothing runs until consumed | T C |
| `fun-06` | Adapters | `map`, `filter`, `zip`, `flat_map`, `windows` | S |
| `fun-07` | Consumers | `fold`, `collect`, `any`, `sum` | S |
| `fun-08` | `IntoIterator` | `iter`, `iter_mut`, `into_iter` | T |
| `fun-09` | Writing an iterator | Double-ended, exact size, peekable, fused | none |
| `fun-10` | Loops and iterators compared | Same machine code | D |

## 11. Smart pointers

Ownership shapes beyond one owner.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `ptr-01` | `Box` | Heap value, recursive types | T C |
| `ptr-02` | `Deref` | Coercion, `DerefMut` | D |
| `ptr-03` | `Drop` and RAII | Guards, early `drop`, `DropGuard` | T |
| `ptr-04` | `Rc` | Counting owners | T C |
| `ptr-05` | `Cell` and `RefCell` | Interior mutability, run-time borrow checks | S |
| `ptr-06` | Shared and mutable | `Rc<RefCell<T>>` graph | S |
| `ptr-07` | Cycles and `Weak` | Leaks made visible | S C |
| `ptr-08` | `Cow` | Clone only when needed | T |
| `ptr-09` | Compute once | `OnceCell`, `LazyCell` | none |
| `ptr-10` | Unsized types | `Sized`, `[T]`, `str`, fat pointers, `Box<str>` | D |
| `ptr-11` | Project: linked list, three ways | `Box`, `Rc`, indices in a `Vec` | S |

## 12. Testing and diagnosis

Knowing that it works.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `tst-01` | Unit tests | `#[test]`, asserts, `should_panic`, tests that return `Result` | none |
| `tst-02` | Running tests | Filter, ignore, threads, captured output | none |
| `tst-03` | Test organisation | Integration, shared helpers, doc tests, dev-dependencies | D |
| `tst-04` | Beyond examples | Property tests, shrinking, snapshots, fuzzing (nightly), a test double | S |
| `tst-05` | Benchmarks | `black_box`, release builds, Criterion, `#[bench]` (nightly only), misleading numbers | S |
| `tst-06` | Debugging | `dbg!`, backtraces, `rust-gdb`, `tracing` levels and `RUST_LOG` | none |
| `tst-07` | Profiling | Sampling profiles and flame graphs (pprof), allocation counts (dhat), inlining hides frames | D |
| `tst-08` | Finding undefined behaviour | Miri (nightly), AddressSanitizer (nightly), leaks, UB that prints a wrong value | S |

## 13. Files, processes and networks

Talking to the world.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `io-01` | Arguments and environment | `env::args`, variables, `clap` | none |
| `io-02` | Reading and writing files | `File`, `fs`, line reading, locks | D |
| `io-03` | `Read`, `Write`, `BufRead`, `Seek` | Why buffering matters | S |
| `io-04` | Standard streams | stdin, stdout, stderr, redirection | D |
| `io-05` | Paths and directories | `Path`, `PathBuf`, metadata | none |
| `io-06` | Child processes | Spawn, pipes, wait, exit status | D |
| `io-07` | Sockets | TCP, UDP, addresses | S |
| `io-08` | Time | `Instant`, `SystemTime`, `Duration` | none |
| `io-09` | Serialisation | `serde`, JSON | D |
| `io-10` | Project: a small grep | Structure, tests, environment, stderr, iterators | none |

## 14. Threads

Concurrency that the compiler checks.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `con-01` | Threads | Spawn, join, interleaving | S C |
| `con-02` | Moving data into threads | `move`, scoped threads | T |
| `con-03` | Channels | Sending, many producers, bounded | S C |
| `con-04` | `Mutex` | Guards, poisoning | S |
| `con-05` | `Arc` | Atomic counting | S |
| `con-06` | Other locks | `RwLock`, `Condvar`, `Barrier`, `OnceLock`, `LazyLock` | S |
| `con-07` | `Send` and `Sync` | Why `Rc` stays on one thread | D |
| `con-08` | Deadlock | Lock order | S C |
| `con-09` | Races | Data race against race condition | S |
| `con-10` | Atomics | Load, store, compare and swap | S |
| `con-11` | Memory ordering | Relaxed, acquire, release, sequential | S C |
| `con-12` | Thread locals, parking and names | `thread_local!`, `park` | none |
| `con-13` | Data parallelism | Map and reduce, Rayon | S |
| `con-14` | Project: multithreaded web server | Thread pool, graceful shutdown | S |

## 15. Async

Many waits on few threads.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `asy-01` | Why async | Concurrency, parallelism, waiting | C S |
| `asy-02` | `async` and `.await` | Futures do nothing until polled | S |
| `asy-03` | The `Future` trait | `poll`, `Ready`, `Pending` | S |
| `asy-04` | The state machine | What the compiler generates | S C |
| `asy-05` | Wakers and executors | Who polls again | S C |
| `asy-06` | `Pin` | Self-reference and moving | T C |
| `asy-07` | Running futures together | `join`, `select`, racing | S |
| `asy-08` | Tasks and runtimes | Spawn, Tokio, alternatives, tasks against threads | S |
| `asy-09` | Sharing between tasks | Channels, async locks | S |
| `asy-10` | Streams | Async iteration | S |
| `asy-11` | Cancellation and clean-up | Dropping a future, cancel safety, structured concurrency | S |
| `asy-12` | Blocking and starvation | `spawn_blocking`, yielding, sync and async together | S |
| `asy-13` | Async closures and traits | `AsyncFn`, `Send` bounds, recursion | none |
| `asy-14` | Timers, signals and async I/O | Readiness, completion, io_uring | D |
| `asy-15` | Project: build an executor | Queue, waker, timer | S |
| `asy-16` | Project: chat server | Broadcast, shutdown, tests | none |

## 16. Macros

Code that writes code.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `mac-01` | What a macro does | Expansion before type checking | S C |
| `mac-02` | `macro_rules!` | Matchers and transcribers | S |
| `mac-03` | Fragments and repetition | `$x:expr`, `$(...),*`, overloads | S |
| `mac-04` | Hygiene, scope and export | `$crate`, `#[macro_export]` | D |
| `mac-05` | Macro patterns | Recursion, small languages, variadics, follow sets | S |
| `mac-06` | Procedural macros | Token streams, `syn`, `quote` | D |
| `mac-07` | Writing a derive macro | End to end | none |
| `mac-08` | Attribute and function-like macros | When to use them | none |
| `mac-09` | Debugging macros | `cargo expand`, good error messages | none |

## 17. Unsafe and low level

What safe Rust is built on.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `uns-01` | The unsafe contract | Five extra abilities, safe wrappers, soundness | D |
| `uns-02` | Raw pointers | `*const`, `*mut`, `&raw` | T |
| `uns-03` | Unsafe functions, traits and externs | Preconditions, `unsafe extern`, unsafe attributes | none |
| `uns-04` | Undefined behaviour | The list, and why "it worked" proves nothing | S |
| `uns-05` | Memory layout | Size, alignment, padding, `repr` | S C |
| `uns-06` | Unions and transmute | Reinterpreting bytes | S |
| `uns-07` | Uninitialised memory | `MaybeUninit`, drop flags | T |
| `uns-08` | Aliasing and provenance | What the optimiser assumes | S |
| `uns-09` | `NonNull`, `PhantomData`, drop check | Building blocks for containers | D |
| `uns-10` | Leaks and panic safety | `ManuallyDrop`, `mem::forget`, guards | T |
| `uns-11` | Global mutable state | `static mut` and replacements | D |
| `uns-12` | Allocators | `GlobalAlloc`, the stable `Allocator` trait | D |
| `uns-13` | Calling C | `extern "C"`, strings, ownership across the border | D |
| `uns-14` | Being called from C | ABI, linkage, variadics, callbacks, unwinding | D |
| `uns-15` | Assembly and SIMD | `asm!`, naked functions, target features | none |
| `uns-16` | Project: build `Vec` | Allocate, grow, iterate, drain, zero-sized types | T |
| `uns-17` | Project: build `Arc` and `Mutex` | Ordering, drop | S |

## 18. Advanced language and design

What remains, plus judgement.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `adv-01` | The never type | Divergence, fallback | D |
| `adv-02` | Coercion and method lookup | The dot operator, unsizing | S |
| `adv-03` | Compile-time evaluation | `const fn`, const blocks | S |
| `adv-04` | Generic associated types | Lending iterators | D |
| `adv-05` | Run-time type information | `Any`, `TypeId` | none |
| `adv-06` | Life without `std` | `no_std`, panic handler, runtime, `alloc` | D |
| `adv-07` | Inside the compiler | Tokens, HIR, MIR, LLVM, linking | C D |
| `adv-08` | Performance | Inlining, bounds checks, cache layout, allocations | S |
| `adv-09` | Rust design patterns | Builder, typestate, guards, visitor, newtype | D |
| `adv-10` | API guidelines | Naming, semver hazards, sealed traits | none |
| `adv-11` | How Rust evolves | RFCs, nightly, stabilisation, future breakage | D |
| `adv-12` | Reading the Reference | Grammar notation, syntax index | none |

## 19. Capstones

Larger projects, each with checkpoints.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `cap-01` | Project: command-line task manager | Files, errors, tests | none |
| `cap-02` | Project: web API | axum, SQLx, tracing, tests | none |
| `cap-03` | Project: Rust in the browser | WebAssembly, `wasm-bindgen` | D |
| `cap-04` | Project: embedded | `no_std`, simulated board | S |
| `cap-05` | Project: key-value store | Log, index, threads | S |
| `cap-06` | Project: small interpreter | Lexer, parser, evaluator | S |
| `cap-07` | Project: release engineering | Cross-compiling, CI, binary size | none |
