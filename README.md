# Learn

Free programming courses that show what your code does in memory, one step at a time.

Courses: Rust, Python, JavaScript, Go, C++ and Java. Each course is a folder in `courses/programming/`.

```sh
pnpm install
pnpm dev              # local site
pnpm test             # outline, progress and memory layout tests
pnpm build            # checks every course, then builds
pnpm verify:traces    # runs the program behind every memory picture
```

`pnpm verify:traces` needs the compiler of each language. Give it a course name to check only that one: `pnpm verify:traces rust`.

To write a course or a lesson, follow [the create-course skill](.claude/skills/create-course/SKILL.md). Plans and decisions are in [development/](development/docs/README.md).
