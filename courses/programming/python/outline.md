# Python outline

112 lessons in 15 sections. Each ID is permanent: progress is stored against it, so a lesson can be renamed or moved but its ID never changes or gets reused.

Visual codes: D drawing, T trace, S simulator, C HyperFrames clip, none.

## 0. Getting started

Run Python and read what it tells you.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `start-01` | Installing Python | Versions, the launcher, `python` and `python3` | D |
| `start-02` | The REPL and scripts | Interactive mode, running a file, `__name__` | D |
| `start-03` | How Python runs your code | Source, bytecode, the interpreter loop | D C |
| `start-04` | Reading a traceback | From the last line up, the call stack, the error type | D |
| `start-05` | Printing and formatting | `print`, f-strings, width, precision, `repr` | S |
| `start-06` | Virtual environments and packages | `venv`, `pip`, `pyproject.toml` | D |
| `start-07` | Project: number guessing game | Input, a loop, a condition | none |

## 1. Names and objects

The centre of the course. Most Python surprises come from here.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `name-01` | A name is not a box | Objects, names, `id`, binding | T C |
| `name-02` | Assignment shares, it does not copy | `b = a` with a list | T |
| `name-03` | Types belong to objects | `type`, `isinstance`, rebinding to another type | D |
| `name-04` | Mutable and immutable | Lists against strings, numbers and tuples | T |
| `name-05` | `is` and `==` | Identity, equality, when `is` is right | S |
| `name-06` | Passing arguments | A parameter is a new name for the same object | T |
| `name-07` | The mutable default argument | One default object for every call | T |
| `name-08` | Shallow and deep copies | Slicing, `copy.copy`, `copy.deepcopy`, nested lists | T |
| `name-09` | Reference counting and garbage | When an object goes away, cycles, `del` | S |
| `name-10` | Cached small integers and strings | Why `is` sometimes looks right | D |

## 2. Numbers, text and truth

The built-in values you use on every line.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `data-01` | Integers | Any size, `//`, `%`, negative division, bases | S |
| `data-02` | Floating point | `0.1 + 0.2`, rounding, `math.isclose`, `Decimal` | S |
| `data-03` | Strings are sequences | Indexing, slicing, immutability | S |
| `data-04` | Unicode and bytes | Code points, UTF-8, `encode`, `decode` | S |
| `data-05` | String methods | `split`, `join`, `strip`, `replace`, `find` | S |
| `data-06` | Truth and `None` | Falsy values, `and`, `or`, short circuit | S |
| `data-07` | Comparison and chaining | `a < b < c`, ordering, mixed types | S |

## 3. Control flow

Choosing and repeating.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `flow-01` | `if`, `elif`, `else` | Blocks by indentation, conditional expressions | D |
| `flow-02` | `for` and `range` | Iterating anything, `enumerate`, `zip` | T |
| `flow-03` | `while`, `break`, `continue` | Loops with a condition, `else` on a loop | T |
| `flow-04` | `match` and patterns | Literals, sequences, classes, guards | S |
| `flow-05` | Comprehensions | List, dict, set, conditions, nesting | S |
| `flow-06` | Changing a list while looping | Why items are skipped, three safe ways | T |
| `flow-07` | Project: receipt totals | Parsing lines, totals, formatting | none |

## 4. Collections

Where values live together, and what each choice costs.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `coll-01` | How a list grows | References, spare capacity, `append` against `insert` | S C |
| `coll-02` | Slicing and sorting | Steps, slice assignment, `sort`, `sorted`, `key` | S |
| `coll-03` | Tuples and unpacking | Star patterns, swapping, a list inside a tuple | T |
| `coll-04` | How a dict finds a key | Hash, slots, collisions, insertion order | S C |
| `coll-05` | Working with dicts | `get`, `setdefault`, merging, views | T |
| `coll-06` | Sets | Membership, union, difference, `frozenset` | S |
| `coll-07` | `collections` | `Counter`, `defaultdict`, `deque`, `namedtuple` | S |
| `coll-08` | Choosing a collection | Cost of each operation | S |
| `coll-09` | Project: word counter | Reading text, counting, sorting | none |

## 5. Functions

Frames, scope and functions as values.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `func-01` | Calls and frames | The call stack, locals, return | T |
| `func-02` | Arguments in full | Positional, keyword, `*args`, `**kwargs`, `/` and `*` | S |
| `func-03` | Scope and name lookup | Local, enclosing, global, built-in, `global`, `nonlocal` | S |
| `func-04` | `UnboundLocalError` | Why one assignment changes the whole function | T |
| `func-05` | Functions are objects | Passing, storing, `lambda`, `key=` | D |
| `func-06` | Closures | What a closure keeps, the late-binding loop | T C |
| `func-07` | Decorators | A function that wraps a function, `functools.wraps` | T |
| `func-08` | Recursion | Frames piling up, the limit, memoisation | T |
| `func-09` | Docstrings and annotations | `help`, types as documentation | none |

## 6. Iterators and generators

Values made one at a time.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `iter-01` | The iterator protocol | `iter`, `next`, `StopIteration` | T |
| `iter-02` | Iterators run out | One pass only, files, `zip` | T |
| `iter-03` | Generators | `yield`, a frame that pauses | T C |
| `iter-04` | Generator expressions and laziness | Memory against a list | S |
| `iter-05` | Pipelines | Chaining generators, `yield from` | S |
| `iter-06` | `itertools` | `chain`, `islice`, `groupby`, `product` | S |
| `iter-07` | Project: log analyser | A file larger than memory | none |

## 7. Classes

Your own types.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `class-01` | Classes and instances | `__init__`, `self`, the instance dict | T |
| `class-02` | Class attributes and instance attributes | The shared list mistake | T |
| `class-03` | Methods | Bound methods, `classmethod`, `staticmethod` | D |
| `class-04` | Special methods | `__repr__`, `__eq__`, `__len__`, `__getitem__` | S |
| `class-05` | Equality and hashing | `__eq__` with `__hash__`, dict keys | S |
| `class-06` | Inheritance and `super` | Overriding, cooperative calls | D |
| `class-07` | Method resolution order | Several parents, C3 order | S |
| `class-08` | Properties and descriptors | Computed attributes, validation | D |
| `class-09` | Dataclasses and enums | Generated methods, `field`, `frozen`, `Enum` | none |
| `class-10` | Protocols and abstract classes | Duck typing, `abc`, `typing.Protocol` | D |
| `class-11` | `__slots__` | Memory per instance | S |
| `class-12` | Project: bank ledger | Invariants, equality, text output | none |

## 8. Errors and resources

Failing clearly and cleaning up.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `err-01` | Exceptions travel up | Raising, unwinding frames, catching | T |
| `err-02` | `try` in full | `else`, `finally`, order of execution | S |
| `err-03` | Catch the right thing | Hierarchy, bare `except`, `as` | D |
| `err-04` | Your own exceptions | Chaining with `from`, adding context | none |
| `err-05` | `with` and context managers | `__enter__`, `__exit__`, `contextlib` | T |
| `err-06` | Exception groups | `except*`, errors from several tasks | D |

## 9. Modules and packages

Growing past one file.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `mod-01` | Import runs a file once | `sys.modules`, side effects | T |
| `mod-02` | Packages and paths | `__init__.py`, absolute and relative imports, `sys.path` | D |
| `mod-03` | Circular imports | Half-finished modules, three fixes | T |
| `mod-04` | A project layout | `src`, tests, `pyproject.toml`, entry points | D |
| `mod-05` | Dependencies and lock files | Version ranges, reproducible installs | D |
| `mod-06` | Publishing a package | Build, versions, PyPI | none |

## 10. Types and tests

Finding mistakes before users do.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `type-01` | Type hints | What checks them, gradual typing | D |
| `type-02` | Unions, `None` and narrowing | How a checker follows your code | S |
| `type-03` | Generics | Type parameters, bounds | D |
| `type-04` | Tests with pytest | Plain asserts, fixtures, parameters | none |
| `type-05` | Test doubles | `monkeypatch`, `mock`, where to patch | D |
| `type-06` | Debugging | `breakpoint`, stepping, logging | none |
| `type-07` | Profiling | `timeit`, `cProfile`, measuring first | S |

## 11. Files, data and the web

Talking to the world.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `io-01` | Files and paths | Modes, encodings, `pathlib` | D |
| `io-02` | JSON and CSV | Reading, writing, what is lost | S |
| `io-03` | Dates and times | Naive, aware, time zones | S |
| `io-04` | Regular expressions | Matching, groups, greedy and lazy | S |
| `io-05` | Command-line tools | `argparse`, exit codes, streams | none |
| `io-06` | HTTP | Requests, status codes, timeouts | D |
| `io-07` | SQLite | Queries, parameters, transactions | D |
| `io-08` | Project: feed reader | HTTP, parsing, storage, a command line | none |

## 12. Concurrency

Waiting well, and working in parallel.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `conc-01` | Waiting or working | I/O-bound and CPU-bound | C S |
| `conc-02` | Threads | Interleaving, shared objects | S |
| `conc-03` | The GIL | What it protects, what it does not, free-threaded builds | S C |
| `conc-04` | Locks and queues | Races, safe hand-over | S |
| `conc-05` | Processes | Separate memory, pickling, pools | D |
| `conc-06` | `async` and `await` | Coroutines, the event loop | S C |
| `conc-07` | Tasks, groups and cancellation | `TaskGroup`, timeouts | S |
| `conc-08` | Choosing a model | Threads, processes, async | S |

## 13. Inside Python

What happens under the syntax.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `deep-01` | Bytecode | `dis`, the value stack | S |
| `deep-02` | How objects are stored | Headers, reference counts, sizes | D |
| `deep-03` | Attribute lookup in full | Descriptors, `__getattr__`, the type | S |
| `deep-04` | Metaclasses and `__init_subclass__` | What creates a class | D |
| `deep-05` | Extending Python | C extensions, `ctypes`, when it pays | D |

## 14. Capstones

Larger projects, each with checkpoints.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `cap-01` | Project: command-line task manager | Files, errors, tests | none |
| `cap-02` | Project: web API | Routes, validation, a database, tests | none |
| `cap-03` | Project: data report | Cleaning, grouping, charts | none |
| `cap-04` | Project: small interpreter | Tokens, a tree, evaluation | S |
