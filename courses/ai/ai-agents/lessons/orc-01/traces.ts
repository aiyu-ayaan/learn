// Results from real runs with Python 3.14.6.
import { step, trace } from '../../../../programming/rust/memory.ts';
import { name, object } from '../../../../programming/names.ts';

const caveat = 'This is a simplified illustration. A real agent context holds thousands of tokens per file and tool output, not short labels.';

const subagentSource = `def run_subagent(files):
    sub_ctx = []
    for f in files:
        sub_ctx.append(f)
    return f"error in {files[1]}"

main_ctx = ["fix login"]
summary = run_subagent(["auth.log", "db.log"])
main_ctx.append(summary)
print(main_ctx)`;

const directSource = `main_ctx = ["fix login"]
files = ["auth.log", "db.log"]
for f in files:
    main_ctx.append(f)
main_ctx.append("error in db.log")
print(main_ctx)`;

const empty = (id: string) => ({ id, state: 'live' as const, cells: [{ bytes: 2 }] });
const M = (...items: string[]) => object('M', items, 5);
const S = (...items: string[]) => object('S', items, 5);
const F = object('F', ['auth.log', 'db.log'], 5);
const R = object('R', ['error in db.log'], 7);

export const traces = [
  trace('Subagent (clean)', subagentSource, [
    step(7, { main: [name('main_ctx', 'M')] }, [M('fix login')], 'The main agent starts with one item in its context: the task.'),
    step(8, { main: [name('main_ctx', 'M')], run_subagent: [name('files', 'F'), name('sub_ctx', 'S')] }, [M('fix login'), F, empty('S')], 'Spawning a subagent opens a fresh context frame with an empty sub_ctx.'),
    step(4, { main: [name('main_ctx', 'M')], run_subagent: [name('files', 'F'), name('sub_ctx', 'S')] }, [M('fix login'), F, S('auth.log')], 'The subagent reads auth.log into its own context, not main_ctx.'),
    step(4, { main: [name('main_ctx', 'M')], run_subagent: [name('files', 'F'), name('sub_ctx', 'S')] }, [M('fix login'), F, S('auth.log', 'db.log')], 'It reads db.log into sub_ctx as well. Main context size has not changed.'),
    step(5, { main: [name('main_ctx', 'M'), name('summary', 'R')] }, [M('fix login'), R], 'The subagent returns one summary string. Its own frame and noisy logs are gone.'),
    step(9, { main: [name('main_ctx', 'M'), name('summary', 'R')] }, [M('fix login', 'error in db.log'), R], 'main_ctx appends only the summary.'),
    step(10, { main: [name('main_ctx', 'M'), name('summary', 'R')] }, [M('fix login', 'error in db.log'), R], 'The main agent keeps a small, focused context.', "['fix login', 'error in db.log']"),
  ], caveat),
  trace('Direct read (bloated)', directSource, [
    step(1, { main: [name('main_ctx', 'M')] }, [M('fix login')], 'The main agent starts with one item in its context: the task.'),
    step(2, { main: [name('main_ctx', 'M'), name('files', 'F')] }, [M('fix login'), F], 'Without a subagent, the main agent lists the log files itself.'),
    step(4, { main: [name('main_ctx', 'M'), name('files', 'F')] }, [M('fix login', 'auth.log'), F], 'Reading auth.log appends the whole file directly into main_ctx.'),
    step(4, { main: [name('main_ctx', 'M'), name('files', 'F')] }, [M('fix login', 'auth.log', 'db.log'), F], 'Reading db.log appends a second noisy file into main_ctx.'),
    step(5, { main: [name('main_ctx', 'M'), name('files', 'F')] }, [M('fix login', 'auth.log', 'db.log', 'error in db.log'), F], 'Even after finding the error, both raw logs stay in main_ctx for every later turn.'),
    step(6, { main: [name('main_ctx', 'M'), name('files', 'F')] }, [M('fix login', 'auth.log', 'db.log', 'error in db.log'), F], 'Every future model call now pays for the raw logs.', "['fix login', 'auth.log', 'db.log', 'error in db.log']"),
  ], caveat),
];
