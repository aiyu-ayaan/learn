# Coverage check

This file maps official Rust documentation to lesson IDs in [the Rust outline](../../courses/programming/rust/outline.md), to find topics the curriculum misses.

**Checked section by section:** the Rust Book, the Reference, the Rustonomicon, the Async Book (guide and reference parts), the 2024 part of the Edition Guide, the Cargo Book and Rust by Example. That is 527 sections. 9 are left out on purpose, because they are navigation, history or background pages.

**Checked by group only:** the standard library, by module and not by function. Language changes were read from the release notes for 1.85 to 1.100.

**Not checked:** the rustc, Clippy, rustdoc and Embedded books, and the Unstable Book. Our lessons touch these topics but do not aim to cover them fully.

Outlines were fetched on 2026-12-14. A script confirmed that every section has an entry and that every lesson ID exists. The matches themselves were made by hand from section titles. This shows that each topic has a place, not that a lesson covers it well. When development starts, the script belongs in CI.

## Language changes since the 2024 edition

Features that older tutorials miss. Source: `RELEASES.md`, versions 1.85 to 1.100.

| Version | Feature | Lesson |
| --- | --- | --- |
| 1.85 | 2024 edition | `mod-14` |
| 1.85 | Async closures | `asy-13` |
| 1.86 | Trait object upcasting | `gen-09` |
| 1.86 | `#[target_feature]` on safe functions | `uns-15` |
| 1.87 | `use<...>` capture in trait methods | `gen-07` |
| 1.87 | `asm!` jumps to labels | `uns-15` |
| 1.88 | Let chains (2024 edition) | `typ-08` |
| 1.88 | Naked functions | `uns-15` |
| 1.88 | `cfg(true)` and `cfg(false)` | `mod-08` |
| 1.89 | Inferred const arguments, `_` | `gen-16` |
| 1.89 | `repr(u128)`, `repr(i128)` | `uns-05` |
| 1.89 | File locks | `io-02` |
| 1.92 | `&raw` on union fields in safe code | `uns-06` |
| 1.95 | `if let` guards on match arms | `typ-08` |
| 1.96 | New `core::range` types | `bas-17` |
| 1.99 | Defining C-variadic functions | `uns-14` |
| 1.100 | Never type `!` | `adv-01` |
| 1.100 | `Allocator` trait, `Vec::new_in` | `uns-12` |
| 1.100 | `DropGuard` | `ptr-03` |
| 1.100 | Cargo unused-dependency report and cooldown | `mod-07` |

Rust ships every six weeks. Release 1.101 is due on 2026-12-24. Each release needs a pass over this table.

## Standard library

Public modules of `std` 1.100.1, grouped.

| Modules | Lessons |
| --- | --- |
| integer and float modules, `num`, `char`, `ascii`, `primitive` | `bas-04`, `bas-05`, `bas-06`, `col-10` |
| `string`, `str`, `fmt`, `format` | `own-12`, `col-03`, `col-04`, `start-05` |
| `vec`, `slice`, `array`, `collections`, `hash` | `bas-09`, `col-01` to `col-09` |
| `option`, `result`, `error`, `panic`, `backtrace` | `typ-06`, unit 7 |
| `clone`, `cmp`, `default`, `convert`, `borrow`, `ops`, `marker` | `gen-11` to `gen-13`, `con-07` |
| `iter`, `range` | `bas-17`, unit 10 |
| `boxed`, `rc`, `cell`, `pin`, `any` | unit 11, `asy-06`, `adv-05` |
| `mem`, `ptr`, `alloc`, `ffi`, `arch`, `hint` | unit 17, `tst-05` |
| `env`, `fs`, `io`, `path`, `process`, `net`, `time`, `os` | unit 13 |
| `sync`, `thread` | unit 14 |
| `future`, `task` | unit 15 |
| `prelude` | `mod-06` |

Modules that are still experimental, such as `simd`, `autodiff`, `offload`, `async_iter`, `f16`, `f128`, `random`, `pat`, `view`, `field` and `intrinsics`, are mentioned in `adv-11` and get a lesson when they become stable. Stability of each one was not checked individually.

## The Rust Programming Language

87 sections.

| Official section | Our lessons |
| --- | --- |
| Installation | `start-01` |
| Hello, World! | `start-02` |
| Hello, Cargo! | `start-03` |
| Programming a Guessing Game | `start-07` |
| Variables and Mutability | `bas-01`, `bas-02`, `bas-03` |
| Data Types | `bas-04`, `bas-05`, `bas-06`, `bas-08`, `bas-09` |
| Functions | `bas-13`, `bas-12` |
| Comments | `start-04` |
| Control Flow | `bas-14`, `bas-15`, `bas-16`, `bas-17` |
| What is Ownership? | `own-01`, `own-02`, `own-03`, `own-04`, `own-05` |
| References and Borrowing | `own-06`, `own-07`, `own-11` |
| The Slice Type | `own-12` |
| Defining and Instantiating Structs | `typ-01`, `typ-02` |
| An Example Program Using Structs | `typ-12`, `typ-03` |
| Methods | `typ-03` |
| Defining an Enum | `typ-04`, `typ-06` |
| The `match` Control Flow Construct | `typ-07` |
| Concise Control Flow with `if let` and `let...else` | `typ-08` |
| Packages and Crates | `mod-01` |
| Control Scope and Privacy with Modules | `mod-02`, `mod-04` |
| Paths for Referring to an Item in the Module Tree | `mod-03` |
| Bringing Paths Into Scope with the `use` Keyword | `mod-03` |
| Separating Modules into Different Files | `mod-05` |
| Storing Lists of Values with Vectors | `col-01`, `col-02` |
| Storing UTF-8 Encoded Text with Strings | `col-03`, `col-04` |
| Storing Keys with Associated Values in Hash Maps | `col-05`, `col-06` |
| Unrecoverable Errors with `panic!` | `err-01` |
| Recoverable Errors with `Result` | `err-02`, `err-03` |
| To `panic!` or Not to `panic!` | `err-07` |
| Generic Data Types | `gen-01`, `gen-02` |
| Defining Shared Behavior with Traits | `gen-03`, `gen-04`, `gen-05` |
| Validating References with Lifetimes | `lif-01`, `lif-02`, `lif-03`, `lif-04`, `lif-05` |
| How to Write Tests | `tst-01` |
| Controlling How Tests Are Run | `tst-02` |
| Test Organization | `tst-03` |
| Accepting Command Line Arguments | `io-01` |
| Reading a File | `io-02` |
| Refactoring to Improve Modularity and Error Handling | `io-10` |
| Adding Functionality with Test Driven Development | `io-10` |
| Working with Environment Variables | `io-01`, `io-10` |
| Redirecting Errors to Standard Error | `io-04`, `io-10` |
| Closures | `fun-01`, `fun-02`, `fun-03` |
| Processing a Series of Items with Iterators | `fun-05`, `fun-06`, `fun-07` |
| Improving Our I/O Project | `io-10` |
| Performance in Loops vs. Iterators | `fun-10` |
| Customizing Builds with Release Profiles | `mod-10` |
| Publishing a Crate to Crates.io | `mod-12` |
| Cargo Workspaces | `mod-09` |
| Installing Binaries with `cargo install` | `mod-12` |
| Extending Cargo with Custom Commands | `mod-12` |
| Using `Box<T>` to Point to Data on the Heap | `ptr-01` |
| Treating Smart Pointers Like Regular References | `ptr-02` |
| Running Code on Cleanup with the `Drop` Trait | `ptr-03` |
| `Rc<T>`, the Reference Counted Smart Pointer | `ptr-04` |
| `RefCell<T>` and the Interior Mutability Pattern | `ptr-05`, `ptr-06` |
| Reference Cycles Can Leak Memory | `ptr-07` |
| Using Threads to Run Code Simultaneously | `con-01`, `con-02` |
| Transfer Data Between Threads with Message Passing | `con-03` |
| Shared-State Concurrency | `con-04`, `con-05` |
| Extensible Concurrency with `Send` and `Sync` | `con-07` |
| Futures and the Async Syntax | `asy-02` |
| Applying Concurrency with Async | `asy-08`, `asy-09` |
| Working With Any Number of Futures | `asy-07`, `asy-12` |
| Streams: Futures in Sequence | `asy-10` |
| A Closer Look at the Traits for Async | `asy-03`, `asy-06` |
| Futures, Tasks, and Threads | `asy-08` |
| Characteristics of Object-Oriented Languages | `gen-18` |
| Using Trait Objects to Abstract over Shared Behavior | `gen-08`, `gen-10` |
| Implementing an Object-Oriented Design Pattern | `gen-18` |
| All the Places Patterns Can Be Used | `typ-09` |
| Refutability: Whether a Pattern Might Fail to Match | `typ-09` |
| Pattern Syntax | `typ-10` |
| Unsafe Rust | `uns-01`, `uns-02`, `uns-03`, `uns-11` |
| Advanced Traits | `gen-06`, `gen-11`, `gen-15`, `gen-04`, `gen-14` |
| Advanced Types | `bas-10`, `adv-01`, `ptr-10` |
| Advanced Functions and Closures | `fun-04` |
| Macros | `mac-01`, `mac-02`, `mac-06` |
| Building a Single-Threaded Web Server | `con-14`, `io-07` |
| From Single-Threaded to Multithreaded Server | `con-14` |
| Graceful Shutdown and Cleanup | `con-14` |
| A - Keywords | `bas-18` |
| B - Operators and Symbols | `bas-07`, `typ-10` |
| C - Derivable Traits | `typ-12`, `gen-12` |
| D - Useful Development Tools | `start-06` |
| E - Editions | `mod-14` |
| F - Translations of the Book | left out on purpose (navigation or background page) |
| G - How Rust is Made and “Nightly Rust” | `adv-11`, `start-01` |

## The Rust Reference

107 sections.

| Official section | Our lessons |
| --- | --- |
| Notation | `adv-12` |
| Input format | `bas-18` |
| Shebang | `bas-18` |
| Keywords | `bas-18` |
| Identifiers | `bas-18` |
| Comments | `start-04` |
| Whitespace | `bas-18` |
| Tokens | `bas-18` |
| Macros by example | `mac-02`, `mac-03` |
| Procedural macros | `mac-06`, `mac-07`, `mac-08` |
| Crates and source files | `mod-01` |
| Conditional compilation | `mod-08` |
| Modules | `mod-02`, `mod-05` |
| Extern crates | `mod-01` |
| Use declarations | `mod-03` |
| Functions | `bas-13` |
| Type aliases | `bas-10` |
| Structs | `typ-01`, `typ-02` |
| Enumerations | `typ-04` |
| Unions | `uns-06` |
| Constant items | `bas-03` |
| Static items | `bas-03`, `uns-11` |
| Traits | `gen-03`, `gen-04`, `gen-09` |
| Implementations | `gen-01`, `gen-14` |
| External blocks | `uns-13` |
| Generic parameters | `gen-01`, `gen-16` |
| Associated items | `gen-06` |
| Testing | `tst-01` |
| Derive | `typ-12` |
| Diagnostics | `mod-15` |
| Code generation | `mod-15`, `adv-08` |
| Limits | `mod-15`, `mac-05` |
| Type system | `mod-15` |
| Debugger | `tst-06` |
| Statements | `bas-12` |
| Literal expressions | `bas-04`, `bas-18`, `col-10` |
| Path expressions | `mod-03` |
| Block expressions | `bas-12`, `adv-03`, `asy-02` |
| Operator expressions | `bas-07`, `bas-11` |
| Grouped expressions | `bas-07` |
| Array and index expressions | `bas-09` |
| Tuple and index expressions | `bas-08` |
| Struct expressions | `typ-01` |
| Call expressions | `bas-13` |
| Method call expressions | `typ-03`, `adv-02` |
| Field access expressions | `typ-01` |
| Closure expressions | `fun-01`, `fun-02` |
| Loop expressions | `bas-15`, `bas-16`, `bas-17` |
| Range expressions | `bas-17` |
| If expressions | `bas-14`, `typ-08` |
| Match expressions | `typ-07` |
| Return expressions | `bas-13` |
| Await expressions | `asy-02` |
| Underscore expressions | `bas-10` |
| Patterns | `typ-09`, `typ-10`, `typ-11` |
| Boolean type | `bas-06` |
| Numeric types | `bas-04`, `bas-05` |
| Character type | `bas-06` |
| String slice type | `own-12` |
| Never type | `adv-01` |
| Tuple types | `bas-08` |
| Array types | `bas-09` |
| Slice types | `own-12` |
| Struct types | `typ-01` |
| Enumerated types | `typ-04` |
| Union types | `uns-06` |
| Function item types | `fun-04` |
| Closure types | `fun-02`, `fun-03` |
| Pointer types | `own-06`, `uns-02` |
| Function pointer types | `fun-04` |
| Trait object types | `gen-08` |
| Impl trait type | `gen-07` |
| Type parameters | `gen-01` |
| Inferred type | `bas-10` |
| Dynamically sized types | `ptr-10` |
| Type layout | `uns-05`, `typ-05` |
| Interior mutability | `ptr-05` |
| Subtyping and variance | `lif-07` |
| Trait and lifetime bounds | `gen-05`, `lif-06`, `lif-08` |
| Type coercions | `adv-02` |
| Divergence | `adv-01` |
| Destructors | `own-15` |
| Lifetime elision | `lif-03` |
| Special types and traits | `ptr-01`, `con-07`, `ptr-10`, `ptr-03` |
| Namespaces | `mod-06` |
| Scopes | `mod-06`, `bas-02` |
| Preludes | `mod-06` |
| Paths | `mod-03`, `gen-15` |
| Name resolution | `mod-06` |
| Visibility and privacy | `mod-04` |
| Memory allocation and lifetime | `fnd-04`, `fnd-05` |
| Variables | `bas-01` |
| Panic | `err-01` |
| Linkage | `uns-14` |
| Inline assembly | `uns-15` |
| The `unsafe` keyword | `uns-01`, `uns-03` |
| Behavior considered undefined | `uns-04` |
| Behavior not considered unsafe | `uns-04`, `uns-10` |
| Constant evaluation | `adv-03` |
| Application binary interface | `uns-14` |
| The Rust runtime | `adv-06` |
| Grammar summary | `adv-12` |
| Syntax index | `adv-12` |
| Macro follow-set ambiguity formal specification | `mac-05` |
| Influences | left out on purpose (navigation or background page) |
| Test summary | left out on purpose (navigation or background page) |
| Glossary | `adv-12` |

## The Rustonomicon

50 sections.

| Official section | Our lessons |
| --- | --- |
| How Safe and Unsafe Interact | `uns-01` |
| What Unsafe Can Do | `uns-01`, `uns-04` |
| Working with Unsafe | `uns-01` |
| repr(Rust) | `uns-05` |
| Exotically Sized Types | `ptr-10` |
| Other reprs | `uns-05` |
| References | `own-06`, `own-07` |
| Aliasing | `uns-08` |
| Lifetimes | `lif-01` |
| Limits of Lifetimes | `lif-09` |
| Lifetime Elision | `lif-03` |
| Unbounded Lifetimes | `lif-09` |
| Higher-Rank Trait Bounds | `lif-08` |
| Subtyping and Variance | `lif-07` |
| Drop Check | `uns-09` |
| PhantomData | `uns-09`, `gen-17` |
| Splitting Borrows | `own-13` |
| Coercions | `adv-02` |
| The Dot Operator | `adv-02` |
| Casts | `bas-11` |
| Transmutes | `uns-06` |
| Checked | `uns-07` |
| Drop Flags | `uns-07` |
| Unchecked | `uns-07` |
| Constructors | `uns-10` |
| Destructors | `uns-10`, `ptr-03` |
| Leaking | `uns-10` |
| Exception Safety | `uns-10` |
| Poisoning | `con-04`, `uns-10` |
| Races | `con-09` |
| Send and Sync | `con-07` |
| Atomics | `con-10`, `con-11` |
| Layout | `uns-16` |
| Allocating | `uns-16` |
| Push and Pop | `uns-16` |
| Deallocating | `uns-16` |
| Deref | `uns-16` |
| Insert and Remove | `uns-16` |
| IntoIter | `uns-16` |
| RawVec | `uns-16` |
| Drain | `uns-16` |
| Handling Zero-Sized Types | `uns-16` |
| Final Code | `uns-16` |
| Layout | `uns-17` |
| Base Code | `uns-17` |
| Cloning | `uns-17` |
| Dropping | `uns-17` |
| Final Code | `uns-17` |
| FFI | `uns-13`, `uns-14` |
| #[panic_handler] | `adv-06` |

## Asynchronous Programming in Rust (guide and reference parts)

29 sections.

| Official section | Our lessons |
| --- | --- |
| By topic | left out on purpose (navigation or background page) |
| FAQs | left out on purpose (navigation or background page) |
| Index | left out on purpose (navigation or background page) |
| Introduction | `asy-01` |
| Concurrent programming | `asy-01` |
| Async and await | `asy-02` |
| More async/await topics | `asy-13` |
| IO and issues with blocking | `asy-12` |
| Composing futures concurrently | `asy-07` |
| Channels, locking, and synchronization | `asy-09` |
| Tools for async programming | `tst-06` |
| Destruction and clean-up | `asy-11` |
| Futures | `asy-03` |
| Runtimes | `asy-08` |
| Timers and signal handling | `asy-14` |
| Async iterators (streams) | `asy-10` |
| Implementing futures and streams | `asy-03`, `asy-10` |
| Alternate runtimes | `asy-08` |
| Implementing your own runtime | `asy-15`, `asy-05` |
| async in sync, sync in async | `asy-12` |
| Async IO: readiness vs completion, and io_uring | `asy-14` |
| Design patterns | `asy-09`, `asy-16` |
| Cancellation and cancellation safety | `asy-11` |
| Starvation | `asy-12` |
| Pinning | `asy-06` |
| Async and FFI | `uns-14` |
| Comparing async programming in Rust to other languages | `asy-01` |
| The implementation of async/await in rustc | `asy-04` |
| Structured concurrency | `asy-11` |

## Edition Guide, Rust 2024

26 sections.

| Official section | Our lessons |
| --- | --- |
| RPIT lifetime capture rules | `gen-07` |
| `if let` temporary scope | `own-15`, `typ-08` |
| `let` chains in `if` and `while` | `typ-08` |
| Tail expression temporary scope | `own-15` |
| Match ergonomics reservations | `typ-11` |
| Unsafe `extern` blocks | `uns-03` |
| Unsafe attributes | `uns-03` |
| `unsafe_op_in_unsafe_fn` warning | `uns-03` |
| Disallow references to `static mut` | `uns-11` |
| Never type fallback change | `adv-01` |
| Macro fragment specifiers | `mac-03` |
| Missing macro fragment specifiers | `mac-03` |
| `gen` keyword | `mod-14` |
| Reserved syntax | `mod-14` |
| Changes to the prelude | `mod-06` |
| Add `IntoIterator` for `Box<[T]>` | `fun-08` |
| Newly unsafe functions | `uns-03` |
| Cargo: Rust-version aware resolver | `mod-07` |
| Cargo: Table and key name consistency | `mod-14` |
| Cargo: Override inherited default-features | `mod-08` |
| Rustdoc combined tests | `mod-11` |
| Rustdoc nested `include!` change | `mod-11` |
| Rustfmt: Style edition | `start-06` |
| Rustfmt: Formatting fixes | `start-06` |
| Rustfmt: Raw identifier sorting | `start-06` |
| Rustfmt: Version sorting | `start-06` |

## The Cargo Book

80 sections.

| Official section | Our lessons |
| --- | --- |
| Installation | `start-01` |
| First Steps with Cargo | `start-03` |
| Why Cargo Exists | `start-03` |
| Creating a New Package | `start-03` |
| Working on an Existing Package | `start-03` |
| Dependencies | `mod-07` |
| Package Layout | `mod-05`, `tst-03` |
| Cargo.toml vs Cargo.lock | `mod-07` |
| Tests | `tst-02` |
| Continuous Integration | `cap-07` |
| Publishing on crates.io | `mod-12` |
| Cargo Home | `mod-16` |
| Optimizing Build Performance | `mod-16` |
| Cargo Targets | `mod-01` |
| Rust version | `mod-14` |
| Workspaces | `mod-09` |
| Overriding Dependencies | `mod-17` |
| Source Replacement | `mod-17` |
| Dependency Resolution | `mod-07` |
| Features Examples | `mod-08` |
| Profiles | `mod-10` |
| Configuration | `mod-16` |
| Environment Variables | `mod-16` |
| Build Script Examples | `mod-13` |
| Build Cache | `mod-16` |
| Package ID Specifications | `mod-17` |
| External Tools | `mod-12` |
| Credential Provider Protocol | `mod-17` |
| Registry Index | `mod-17` |
| Registry Web API | `mod-17` |
| SemVer Compatibility | `adv-10`, `mod-07` |
| Future incompat report | `adv-11` |
| Reporting build timings | `mod-16` |
| Lints | `mod-15`, `mod-16` |
| Unstable Features | `adv-11` |
| cargo | `start-03` |
| cargo help | `start-03` |
| cargo version | `start-01` |
| cargo bench | `tst-05` |
| cargo build | `start-03` |
| cargo check | `start-03` |
| cargo clean | `mod-16` |
| cargo clippy | `start-06` |
| cargo doc | `mod-11` |
| cargo fetch | `mod-17` |
| cargo fix | `mod-14` |
| cargo fmt | `start-06` |
| cargo miri | `tst-08` |
| cargo run | `start-03` |
| cargo rustc | `mod-16` |
| cargo rustdoc | `mod-11` |
| cargo test | `tst-02` |
| cargo add | `mod-07` |
| cargo generate-lockfile | `mod-07` |
| cargo info | `mod-07` |
| cargo locate-project | `mod-16` |
| cargo metadata | `mod-17` |
| cargo pkgid | `mod-17` |
| cargo remove | `mod-07` |
| cargo tree | `mod-07` |
| cargo update | `mod-07` |
| cargo vendor | `mod-17` |
| cargo init | `start-03` |
| cargo install | `mod-12` |
| cargo new | `start-03` |
| cargo search | `mod-07` |
| cargo uninstall | `mod-12` |
| cargo login | `mod-12` |
| cargo logout | `mod-12` |
| cargo owner | `mod-12` |
| cargo package | `mod-12` |
| cargo publish | `mod-12` |
| cargo yank | `mod-12` |
| cargo report | `adv-11` |
| cargo report future-incompatibilities | `adv-11` |
| Deprecated and Removed | `mod-14` |
| FAQ | left out on purpose (navigation or background page) |
| Changelog | left out on purpose (navigation or background page) |
| Appendix: Glossary | left out on purpose (navigation or background page) |
| Appendix: Git Authentication | `mod-17` |

## Rust by Example

148 sections.

| Official section | Our lessons |
| --- | --- |
| Comments | `start-04` |
| Debug | `start-05`, `typ-12` |
| Testcase: List | `start-05` |
| Formatting | `start-05` |
| Literals and operators | `bas-04`, `bas-07` |
| Tuples | `bas-08` |
| Arrays and Slices | `bas-09`, `own-12` |
| Structures | `typ-01`, `typ-02` |
| use | `mod-03`, `typ-04` |
| C-like | `typ-04` |
| Testcase: linked-list | `ptr-01` |
| constants | `bas-03` |
| Mutability | `bas-01` |
| Scope and Shadowing | `bas-02` |
| Declare first | `bas-01` |
| Freezing | `bas-02`, `own-08` |
| Casting | `bas-11` |
| Literals | `bas-04` |
| Inference | `bas-10` |
| Aliasing | `bas-10` |
| `From` and `Into` | `gen-13` |
| `TryFrom` and `TryInto` | `gen-13` |
| To and from `String`s | `gen-13` |
| Expressions | `bas-12` |
| if/else | `bas-14` |
| Nesting and labels | `bas-15` |
| Returning from loops | `bas-15` |
| while | `bas-16` |
| for and range | `bas-17` |
| tuples | `typ-10` |
| arrays/slices | `typ-10` |
| enums | `typ-10` |
| pointers/ref | `typ-11` |
| structs | `typ-10` |
| Guards | `typ-07` |
| Binding | `typ-10` |
| if let | `typ-08` |
| let-else | `typ-08` |
| while let | `typ-08` |
| Methods | `typ-03` |
| Capturing | `fun-02` |
| As input parameters | `fun-03` |
| Type anonymity | `fun-04` |
| Input functions | `fun-04` |
| As output parameters | `fun-04` |
| Iterator::any | `fun-07` |
| Searching through iterators | `fun-07` |
| Higher Order Functions | `fun-04` |
| Diverging functions | `adv-01` |
| Visibility | `mod-04` |
| Struct visibility | `mod-04` |
| The `use` declaration | `mod-03` |
| `super` and `self` | `mod-03` |
| File hierarchy | `mod-05` |
| Creating a Library | `mod-01` |
| Using a Library | `mod-01` |
| Dependencies | `mod-07` |
| Conventions | `mod-05` |
| Tests | `tst-02` |
| Build Scripts | `mod-13` |
| `dead_code` | `mod-15` |
| Crates | `mod-15` |
| Custom | `mod-08` |
| Functions | `gen-01` |
| Implementation | `gen-01` |
| Traits | `gen-03` |
| Testcase: empty bounds | `gen-05` |
| Multiple bounds | `gen-05` |
| Where clauses | `gen-05` |
| New Type Idiom | `typ-02` |
| The Problem | `gen-06` |
| Associated types | `gen-06` |
| Testcase: unit clarification | `gen-17` |
| RAII | `ptr-03` |
| Mutability | `own-03` |
| Partial moves | `own-13` |
| Mutability | `own-07` |
| Aliasing | `own-08` |
| The ref pattern | `typ-11` |
| Explicit annotation | `lif-02` |
| Functions | `lif-02` |
| Methods | `lif-04` |
| Structs | `lif-04` |
| Traits | `lif-04` |
| Bounds | `lif-06` |
| Coercion | `lif-07` |
| Static | `lif-05` |
| Elision | `lif-03` |
| Derive | `typ-12` |
| Returning Traits with `dyn` | `gen-08` |
| Operator Overloading | `gen-11` |
| Drop | `ptr-03` |
| Iterators | `fun-09` |
| `impl Trait` | `gen-07` |
| Clone | `own-04` |
| Supertraits | `gen-04` |
| Disambiguating overlapping traits | `gen-15` |
| Designators | `mac-03` |
| Overload | `mac-03` |
| Repeat | `mac-03` |
| DRY (Don't Repeat Yourself) | `mac-05` |
| DSL (Domain Specific Languages) | `mac-05` |
| Variadics | `mac-05` |
| `panic` | `err-01` |
| `abort` & `unwind` | `err-01` |
| Unpacking options with `?` | `err-04` |
| Combinators: `map` | `err-04` |
| Combinators: `and_then` | `err-04` |
| Defaults: `or`, `or_else`, `get_or_insert`, `get_or_insert_with` | `err-04` |
| `map` for `Result` | `err-04` |
| aliases for `Result` | `err-05` |
| Early returns | `err-03` |
| Introducing `?` | `err-03` |
| Pulling `Result`s out of `Option`s | `err-04` |
| Defining an error type | `err-05` |
| `Box`ing errors | `err-06` |
| Other uses of `?` | `err-06` |
| Wrapping errors | `err-06` |
| Iterating over `Result`s | `err-04` |
| Box, stack and heap | `ptr-01` |
| Vectors | `col-01`, `col-02` |
| Strings | `col-03`, `col-04` |
| `Option` | `typ-06` |
| `?` | `err-03` |
| `panic!` | `err-01` |
| Alternate/custom key types | `col-06` |
| HashSet | `col-07` |
| `Rc` | `ptr-04` |
| `Arc` | `con-05` |
| Testcase: map-reduce | `con-13` |
| Channels | `con-03` |
| Path | `io-05` |
| `open` | `io-02` |
| `create` | `io-02` |
| `read_lines` | `io-02` |
| Pipes | `io-06` |
| Wait | `io-06` |
| Filesystem Operations | `io-05` |
| Argument parsing | `io-01` |
| Foreign Function Interface | `uns-13` |
| Unit testing | `tst-01` |
| Documentation testing | `mod-11`, `tst-03` |
| Integration testing | `tst-03` |
| Dev-dependencies | `tst-03` |
| Inline assembly | `uns-15` |
| Raw identifiers | `bas-18` |
| Documentation | `mod-11` |
| Playground | `start-06` |
