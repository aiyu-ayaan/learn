// Results from real runs with Python 3.14.6.
import { step, trace } from '../../../../programming/rust/memory.ts';
import { name, object } from '../../../../programming/names.ts';

const caveat = 'This is a simplified illustration. Each tuple stands in for a block of tokens. A real compactor uses a model call to write the summary and reloads instruction files from disk.';
const source = `system = ("system", "agent")
rules = ("rules", "use pnpm")
history = [
    ("user", "fix port"),
    ("tool", "line 42: 8000"),
    ("user", "set 8080"),
    ("tool", "updated config"),
]
summary = ("summary", "port set to 8080")
compacted = [system, rules, summary, history[-1]]
print("after:", len(compacted))`;

const S = object('S', ['system: agent'], 6);
const R = object('R', ['rules: pnpm'], 6);
const H = object('H', ['user: fix port', 'tool: line 42: 8000', 'user: set 8080', 'tool: updated'], 8);
const SUM = object('SUM', ['summary: port 8080'], 8);
const C = object('C', ['system: agent', 'rules: pnpm', 'summary: port 8080', 'tool: updated'], 8);

const base = [S, R, H];
const baseAt = { system: 'S', rules: 'R', history: 'H' };

export const traces = [
  trace('Compacting older turns', source, [
    step(8, { main: [name('system', 'S'), name('rules', 'R'), name('history', 'H')] }, base, 'Before compaction: system, rules, and four raw history turns sit in memory.'),
    step(9, { main: [name('system', 'S'), name('rules', 'R'), name('history', 'H'), name('summary', 'SUM')] }, [...base, SUM], 'Compaction condenses the older turns into a short summary. Exact details like line 42 are left out.'),
    step(10, { main: [name('system', 'S'), name('rules', 'R'), name('history', 'H'), name('summary', 'SUM'), name('compacted', 'C')] }, [...base, SUM, C], 'The new context keeps system, rules, the summary, and the latest turn.'),
    step(11, { main: [name('system', 'S'), name('rules', 'R'), name('history', 'H'), name('summary', 'SUM'), name('compacted', 'C')] }, [...base, SUM, C], 'Four compact blocks replace six raw ones.', 'after: 4'),
  ], caveat),
];
