// Results from real runs with Python 3.14.6.
import { step, trace } from '../../../../programming/rust/memory.ts';
import { name, object } from '../../../../programming/names.ts';

const caveat = 'This is a simplified illustration. Each tuple stands in for a full message block of tokens. In Python, context holds references to those tuples.';
const source = `context = []
context.append(("system", "You are a coding agent."))
context.append(("rules", "Use pnpm, never npm."))
context.append(("user", "Run the tests."))
context.append(("assistant", "call: run_tests()"))
context.append(("tool", "3 passed, 0 failed"))
print("items:", len(context))`;

const items = [
  'system: agent',
  'rules: pnpm',
  'user: tests',
  'call: run_tests',
  'tool: 3 passed',
];

const ctx = (n: number) =>
  n ? object('CTX', items.slice(0, n), 8) : { id: 'CTX', state: 'live' as const, cells: [{ bytes: 8 }] };

const frame = () => ({ main: [name('context', 'CTX')] });

export const traces = [
  trace('Building one turn', source, [
    step(1, frame(), [ctx(0)], 'The harness starts with an empty context list before building the request.'),
    step(2, frame(), [ctx(1)], 'First comes the system prompt, which sets the agent role.'),
    step(3, frame(), [ctx(2)], 'Next come the instruction files for this project, such as AGENTS.md.'),
    step(4, frame(), [ctx(3)], 'Your message is appended after the instructions.'),
    step(5, frame(), [ctx(4)], 'The assistant tool call is recorded in the conversation.'),
    step(6, frame(), [ctx(5)], 'The tool result is appended last, so the model sees everything in order.'),
    step(7, frame(), [ctx(5)], 'All five blocks are sent together on the next model call.', 'items: 5'),
  ], caveat),
];
