# C++ outline

113 lessons in 13 sections. Each ID is permanent: progress is stored against it, so a lesson can be renamed or moved but its ID never changes or gets reused.

Visual codes: D drawing, T trace, S simulator, C HyperFrames clip, none.

## 0. Getting started

Tools, compiling and the first program.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `start-01` | Choosing a compiler | GCC, Clang, MSVC, language versions | D |
| `start-02` | Hello, world | `main`, `#include`, `std::println`, streams | D |
| `start-03` | From source to program | Preprocessor, compiler, linker | D C |
| `start-04` | Reading compiler errors | First error first, template noise | D |
| `start-05` | Warnings and sanitizers | `-Wall`, address and undefined sanitizers | S |
| `start-06` | Building with CMake | Targets, configure, build | D |
| `start-07` | Project: guessing game | Input, loops, random numbers | none |

## 1. Language basics

Enough to write small programs.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `bas-01` | Variables and initialisation | `=`, `()`, `{}`, uninitialised values | T |
| `bas-02` | Fundamental types | Sizes, `std::size_t`, fixed widths | S |
| `bas-03` | Integer arithmetic | Overflow, signed and unsigned together | S |
| `bas-04` | Floating point | Precision, comparison | S |
| `bas-05` | `auto` and type deduction | What is dropped: `const`, references | S |
| `bas-06` | `const` and `constexpr` | Promises, compile-time values | D |
| `bas-07` | `if`, `switch`, loops | Init statements, range `for` | T |
| `bas-08` | Functions | Parameters, return, overloading | T |
| `bas-09` | Scope and storage duration | Automatic, static, thread, dynamic | T |
| `bas-10` | Namespaces | Qualified names, `using`, lookup | D |
| `bas-11` | Enums | Scoped, underlying types, flags | D |
| `bas-12` | Project: unit converter | Functions, overloads, output | none |

## 2. Values, references and pointers

How C++ names memory.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `mem-01` | Objects, bytes and addresses | Size, alignment, lifetime | D S |
| `mem-02` | References | Another name, must be bound | T |
| `mem-03` | Pointers | Address, dereference, `nullptr` | T C |
| `mem-04` | Passing by value and by reference | Copies, `const&`, output | T |
| `mem-05` | Arrays and decay | Length lost at a call, `std::array` | T |
| `mem-06` | Pointer arithmetic and `std::span` | Bounds, a view with a length | S |
| `mem-07` | The heap | `new`, `delete`, why you rarely write them | T C |
| `mem-08` | Dangling | References and pointers to ended objects | T |
| `mem-09` | Undefined behaviour | What the compiler may assume | S C |
| `mem-10` | `std::string` and `std::string_view` | Owning, viewing, small strings | T |
| `mem-11` | Project: text statistics | Views, no extra copies | none |

## 3. Classes and lifetime

The centre of the course: construction, copying, destruction.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `cls-01` | Classes and structs | Members, access, invariants | D |
| `cls-02` | Constructors | Member lists, order, `explicit`, delegation | T |
| `cls-03` | Destructors and RAII | Resources tied to scope | T C |
| `cls-04` | Copying | Copy constructor, copy assignment, deep copies | T |
| `cls-05` | Moving | Rvalues, move constructor, moved-from state | T C |
| `cls-06` | `std::move` does not move | A cast, and what follows | T |
| `cls-07` | Value categories | lvalue, xvalue, prvalue | S |
| `cls-08` | Copy elision | Returned values with no copy | T |
| `cls-09` | Rule of zero, three and five | What the compiler writes for you | S |
| `cls-10` | `const` methods and `mutable` | Logical state | D |
| `cls-11` | Operators | Comparison with `<=>`, arithmetic, output | S |
| `cls-12` | Static members and friends | Shared state, narrow access | D |
| `cls-13` | Project: your own string | Every special member, tested | T |

## 4. Ownership with smart pointers

Saying who deletes.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `own-01` | `std::unique_ptr` | One owner, moving it, custom deleters | T C |
| `own-02` | `std::shared_ptr` | The control block, counting | T C |
| `own-03` | `std::weak_ptr` | Breaking cycles | S |
| `own-04` | Passing smart pointers | What each signature means | D |
| `own-05` | Owning containers of objects | Values first, pointers second | D |
| `own-06` | Project: linked list, two ways | `unique_ptr`, indices in a vector | S |

## 5. Inheritance and polymorphism

Choosing behaviour at run time.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `poly-01` | Base and derived | Layout, construction order | D |
| `poly-02` | Virtual functions | The vtable, `override`, `final` | T C |
| `poly-03` | Slicing | Copying the base part only | T |
| `poly-04` | Virtual destructors | Deleting through a base pointer | T |
| `poly-05` | Abstract classes and interfaces | Pure virtual functions | D |
| `poly-06` | Multiple inheritance | Diamonds, virtual bases | D |
| `poly-07` | Casts | `static_cast`, `dynamic_cast`, and the two to avoid | S |
| `poly-08` | Composition or inheritance | Choosing | D |

## 6. Containers and algorithms

The standard library at work.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `std-01` | How `std::vector` grows | Size, capacity, reallocation | S C |
| `std-02` | Iterator invalidation | When a saved position goes bad | T |
| `std-03` | Maps and sets | Trees, ordering, node stability | S |
| `std-04` | Hash containers | Buckets, load factor, custom hashes | S |
| `std-05` | `deque`, `list`, adaptors | Memory shape and cost | S |
| `std-06` | Choosing a container | Cache and cost | S |
| `std-07` | Iterators | Categories, ranges of two | S |
| `std-08` | Lambdas | Captures by value and by reference, seen in memory | T C |
| `std-09` | Algorithms | Sort, search, transform, accumulate | S |
| `std-10` | Ranges and views | Pipelines, laziness, dangling | S |
| `std-11` | `optional`, `variant`, `expected` | Values that may be absent, or one of several | T |
| `std-12` | Project: log analyser | Maps, algorithms, views | none |

## 7. Errors

Failing without leaking.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `err-01` | Exceptions | Throwing, unwinding, catching by reference | T C |
| `err-02` | Exception safety | Basic, strong, no-throw | S |
| `err-03` | `noexcept` | Why moves need it | S |
| `err-04` | Errors as values | `std::expected`, error codes | D |
| `err-05` | Assertions and contracts | Bugs against failures | D |

## 8. Templates

Code the compiler writes for you.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `tmpl-01` | Function templates | Deduction, instantiation | S C |
| `tmpl-02` | Class templates | Members on demand, deduction guides | D |
| `tmpl-03` | Specialisation | Full, partial, choosing overloads instead | S |
| `tmpl-04` | Concepts | Constraints, readable errors | S |
| `tmpl-05` | Variadic templates | Packs, folds | S |
| `tmpl-06` | Perfect forwarding | Forwarding references, `std::forward` | T |
| `tmpl-07` | Compile-time programming | `constexpr`, `consteval`, `if constexpr` | S |
| `tmpl-08` | Type traits | Asking about types | D |
| `tmpl-09` | Reading template errors | Where to look | D |
| `tmpl-10` | Project: typed event bus | Templates, forwarding, tests | none |

## 9. Larger programs

Files, modules and builds.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `proj-01` | Headers and sources | Declarations, definitions, include guards | D |
| `proj-02` | The one definition rule | `inline`, linkage, duplicate symbols | D |
| `proj-03` | Static initialisation order | Globals in several files | S |
| `proj-04` | Modules | `import`, `export`, `import std` | D |
| `proj-05` | Libraries | Static, shared, ABI | D |
| `proj-06` | Packages | vcpkg, Conan, CMake presets | D |
| `proj-07` | Testing | A framework, fixtures, coverage | none |
| `proj-08` | Debugging | Breakpoints, core dumps, sanitizers | none |
| `proj-09` | Profiling | Measuring, cache misses | S |

## 10. Concurrency

Several threads, one memory.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `conc-01` | Threads | `std::jthread`, joining, interleaving | S C |
| `conc-02` | Data races | Undefined, not merely wrong | S |
| `conc-03` | Mutexes and locks | `scoped_lock`, deadlock | S |
| `conc-04` | Condition variables | Waiting, spurious wakeups | S |
| `conc-05` | Futures and tasks | `async`, promises, exceptions | S |
| `conc-06` | Atomics | Operations, compare and exchange | S |
| `conc-07` | Memory order | Relaxed, acquire, release | S C |
| `conc-08` | Parallel algorithms | Execution policies | S |
| `conc-09` | Coroutines | Suspending, promise types, generators | S C |
| `conc-10` | Project: thread pool | Queue, shutdown, tests | S |

## 11. Low level and performance

Close to the machine.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `deep-01` | Object layout | Padding, empty bases, bit fields | S |
| `deep-02` | Cache and data layout | Arrays of structs, structs of arrays | S |
| `deep-03` | Allocators | `pmr`, arenas | S |
| `deep-04` | Strict aliasing and `bit_cast` | Reading bytes legally | S |
| `deep-05` | What the optimiser does | Inlining, as-if, reading assembly | D |
| `deep-06` | Calling C and being called | `extern "C"`, ownership at the border | D |

## 12. Capstones

Larger projects, each with checkpoints.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `cap-01` | Project: your own vector | Growth, moves, exception safety | T |
| `cap-02` | Project: JSON parser | Variants, errors, tests | S |
| `cap-03` | Project: small game | A loop, input, fixed time step | S |
| `cap-04` | Project: key-value store | Files, index, threads | S |
