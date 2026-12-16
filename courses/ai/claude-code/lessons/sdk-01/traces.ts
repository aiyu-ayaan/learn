// Results from a real run with claude-agent-sdk 0.2.196 (Python 3.14.6, model haiku). The messages and turns were counted from that run; hook, thinking and rate-limit events are left out.
import { step, trace, int } from '../../../../programming/rust/memory.ts';

const caveat = 'This is a counter model of one real run. In the SDK, each message is an object (SystemMessage, AssistantMessage, UserMessage, ResultMessage). Another prompt gives another number of turns.';
const S = (messages: number, turns: number) => ({ main: [int('messages', messages), int('turns', turns)] });

const source = `messages = 0
turns = 0
messages += 1
turns += 1
messages += 1
messages += 1
turns += 1
messages += 1
messages += 1
turns += 1
messages += 1
messages += 1
print(messages, turns)`;

export const traces = [
  trace('Fix a bug in calc.py', source, [
    step(1, S(0, 0), [], 'Nothing has happened. messages counts what query() yields, turns counts model replies.'),
    step(2, S(0, 0), [], 'No turn yet.'),
    step(3, S(1, 0), [], 'The SDK yields a SystemMessage with subtype init: session ID, tools, working directory.'),
    step(4, S(1, 1), [], 'Turn 1: Claude evaluates your prompt.'),
    step(5, S(2, 1), [], 'AssistantMessage: a tool_use block, Read calc.py.'),
    step(6, S(3, 1), [], 'UserMessage: the tool result. The file text goes back into the context.'),
    step(7, S(3, 2), [], 'Turn 2: Claude sees the file and decides to edit.'),
    step(8, S(4, 2), [], 'AssistantMessage: a tool_use block, Edit with the old and new line.'),
    step(9, S(5, 2), [], 'UserMessage: the Edit result, updated successfully.'),
    step(10, S(5, 3), [], 'Turn 3: no more tool calls are needed.'),
    step(11, S(6, 3), [], 'AssistantMessage: the final text, one sentence.'),
    step(12, S(7, 3), [], 'ResultMessage, subtype success, num_turns 3. The loop ends.'),
    step(13, S(7, 3), [], 'Seven messages, three turns.', '7 3'),
  ], caveat),
];
