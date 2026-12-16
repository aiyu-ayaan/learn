// Results from real runs with Claude Code 2.1.348 (claude -p, haiku). The strings are the hook_event_name values that a logging hook wrote, in order. Python 3.14.6 builds the same strings.
import { step, trace, int } from '../../../../programming/rust/memory.ts';

const caveat = 'The picture shows only the events a logging hook was wired to: SessionStart, UserPromptSubmit, PreToolUse, PostToolUse, Stop and SessionEnd. Claude Code has more events. Tool names are those the model chose in that run.';
const L = (text: string) => ({ main: [int('log', text)] });

const names1 = ['SessionStart', 'UserPromptSubmit', 'PreToolUse Read', 'PostToolUse Read', 'Stop', 'SessionEnd'];
const notes1 = [
  'The session starts. The hook receives source "startup".',
  'You send the prompt. The hook receives the prompt text.',
  'Claude chose the Read tool. The hook runs before the file is read.',
  'The file was read. The hook receives the tool result as well.',
  'Claude has written its answer.',
  'The process ends.',
];
const src1 = `log = "${names1[0]}"\n` + names1.slice(1).map((n) => `log += " > ${n}"`).join('\n') + '\nprint(log)';

const names2 = ['SessionStart', 'UserPromptSubmit', 'Stop', 'PreToolUse Bash', 'PostToolUse Bash', 'PreToolUse Edit', 'PostToolUse Edit', 'PreToolUse Bash', 'Stop', 'SessionEnd'];
const notes2 = [
  'The session starts.',
  'You send: reply with one word.',
  'Claude answers. The Stop hook finds a failing check and blocks the stop, with stop_hook_active false.',
  'Claude is sent back to work and looks at the project with Bash.',
  'The Bash call finished.',
  'Claude edits calc.py.',
  'The edit finished.',
  'Claude tries to run the check.',
  'Claude answers again. The Stop hook runs once more, now with stop_hook_active true.',
  'The session ends.',
];
const src2 = `log = "${names2[0]}"\n` + names2.slice(1).map((n) => `log += " > ${n}"`).join('\n') + '\nprint(log)';

const walk = (names: string[], notes: string[]) => {
  let acc = '';
  const steps = names.map((n, i) => {
    acc = i === 0 ? n : `${acc} > ${n}`;
    return step(i + 1, L(acc), [], notes[i]);
  });
  steps.push(step(names.length + 1, L(acc), [], 'The program prints the whole order.', acc));
  return steps;
};

export const traces = [
  trace('One prompt, one tool', src1, walk(names1, notes1), caveat),
  trace('A Stop hook blocks once', src2, walk(names2, notes2), caveat),
];
