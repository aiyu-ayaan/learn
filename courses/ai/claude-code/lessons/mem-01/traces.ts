// Results from real runs with Python 3.14.6. The token counts are the example numbers of the context window page of the documentation.
import { step, trace, int } from '../../../../programming/rust/memory.ts';

const caveat = 'The numbers are the illustrative counts from the documentation\'s example session. Your own session has other numbers: run /context to see them. The variable used stands for the tokens in the context window.';
const U = (n: number) => ({ main: [int('used', n)] });

const growth = `used = 0
used += 7850
used += 45
used += 11790
used += 1740
used += 800
print(used)`;

export const traces = [
  trace('One session fills up', growth, [
    step(1, U(0), [], 'The window is empty. Nothing has loaded yet.'),
    step(2, U(7850), [], 'Before you type: system prompt, auto memory, environment info, tool names, skill descriptions and the CLAUDE.md files. 7,850 tokens are in use already.'),
    step(3, U(7895), [], 'Your first prompt adds 45 tokens.'),
    step(4, U(19685), [], 'Claude works: it reads four files, loads two rules, searches, edits, runs a hook and the tests. This adds 11,790 tokens.'),
    step(5, U(21425), [], 'A follow-up prompt, the call to a subagent, its short summary and Claude\'s answer add 1,740 tokens. The subagent\'s own reading stays in its own window.'),
    step(6, U(22225), [], 'A shell command and a skill body add 800 more.'),
    step(7, U(22225), [], 'The window holds 22,225 tokens before /compact.', '22225'),
  ], caveat),
];
