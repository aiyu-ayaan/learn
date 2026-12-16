// Model of /rewind, run with Python 3.14.6. `code` is the version of one file, `chat` the number of prompts kept in the conversation. This is a picture of the rule, not a recording of Claude Code.
import { step, trace, int } from '../../../../programming/rust/memory.ts';

const caveat = 'This is a model with two numbers. A real checkpoint holds file snapshots, and only for files edited by Claude\'s file editing tools. A change made by a Bash command to a file Claude never edited is not tracked.';
const S = (code: number, chat: number) => ({ main: [int('code', code), int('chat', chat)] });

const head = `code = 0
chat = 0
chat += 1
code += 1
chat += 1
code += 1
chat += 1
code += 1`;

const walk = (_last: string, code: number, chat: number, note: string) => [
  step(1, S(0, 0), [], 'Nothing yet. code is the version of the file, chat counts your prompts.'),
  step(2, S(0, 0), [], 'The conversation is empty too.'),
  step(3, S(0, 1), [], 'Prompt 1. Every prompt that starts a turn makes a checkpoint.'),
  step(4, S(1, 1), [], 'Claude edits the file: version 1.'),
  step(5, S(1, 2), [], 'Prompt 2 makes a second checkpoint.'),
  step(6, S(2, 2), [], 'Claude edits again: version 2.'),
  step(7, S(2, 3), [], 'Prompt 3, a third checkpoint.'),
  step(8, S(3, 3), [], 'Version 3. You do not like it. You open /rewind and pick prompt 3.'),
  step(9, S(code, chat), [], note),
  step(10, S(code, chat), [], `The program prints code and chat: ${code} ${chat}.`, `${code} ${chat}`),
];

export const traces = [
  trace('Restore code and conversation', `${head}
code, chat = 2, 2
print(code, chat)`, walk('', 2, 2, 'Both go back to just before prompt 3: file version 2, two prompts. Prompt 3 returns to the input box so you can edit and send it again.'), caveat),
  trace('Restore conversation only', `${head}
chat = 2
print(code, chat)`, walk('', 3, 2, 'The conversation goes back to two prompts. The file stays at version 3.'), caveat),
  trace('Restore code only', `${head}
code = 2
print(code, chat)`, walk('', 2, 3, 'The file goes back to version 2. The conversation keeps all three prompts, so Claude still knows what it tried.'), caveat),
];
