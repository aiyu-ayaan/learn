// Results from real runs with Python 3.14.6. The token counts are the example numbers of the context window page of the documentation.
import { step, trace, int } from '../../../../programming/rust/memory.ts';

const caveat = 'The numbers are the illustrative counts from the documentation\'s example session. Your own session has other numbers: run /context to see them. The variable used stands for the tokens in the context window.';
const U = (n: number) => ({ main: [int('used', n)] });

const after = `used = 7850
used += 1725
used += 6900
used += 620
print(used)`;

export const traces = [
  trace('After /compact', after, [
    step(1, U(7850), [], 'The startup content comes back first: system prompt, memory, tool names, skill descriptions and CLAUDE.md files, reloaded from disk. 7,850 tokens.'),
    step(2, U(9575), [], 'The conversation is replaced by a summary of 1,725 tokens.'),
    step(3, U(16475), [], 'Four recently read files come back, 6,900 tokens in all. Claude gets either the text of a file or its path, to read it again.'),
    step(4, U(17095), [], 'The skill body that was invoked comes back, 620 tokens.'),
    step(5, U(17095), [], '17,095 tokens are in use, against 22,225 before /compact.', '17095'),
  ], caveat),
];
