// Model of one run with Claude Code 2.1.348 (claude -p --output-format stream-json). Python 3.14.6. Counts messages, not tokens.
import { step, trace, int } from '../../../../programming/rust/memory.ts';

const caveat = 'The numbers count messages in the stream of one real run, not tokens. A message can be 10 tokens or 10,000. The point is where each message is stored: in your conversation or in the subagent\'s own.';
const S = (main: number, sub: number) => ({ main: [int('main', main), int('sub', sub)] });

const source = `main = 0
sub = 0
main += 1
main += 1
sub += 1
sub += 1
sub += 1
main += 1
main += 1
print(main, sub)`;

export const traces = [
  trace('Review with a subagent', source, [
    step(1, S(0, 0), [], 'main counts messages in your conversation. sub counts messages in the subagent\'s own context. Both are empty.'),
    step(2, S(0, 0), [], 'Nothing has happened yet.'),
    step(3, S(1, 0), [], 'You ask: use the code-reviewer subagent on calc.py. One message in your conversation.'),
    step(4, S(2, 0), [], 'Claude calls the Agent tool with subagent_type code-reviewer. Your conversation holds the call.'),
    step(5, S(2, 1), [], 'The subagent starts with a fresh context. Its first message is the task prompt Claude wrote.'),
    step(6, S(2, 2), [], 'The subagent calls Read on calc.py. The call is stored in the subagent\'s context, not yours.'),
    step(7, S(2, 3), [], 'The file text comes back to the subagent. It never enters your conversation.'),
    step(8, S(3, 3), [], 'Only the subagent\'s final report returns, as one message in your conversation.'),
    step(9, S(4, 3), [], 'Claude quotes the report to you.'),
    step(10, S(4, 3), [], 'Four messages in your conversation, three in the subagent.', '4 3'),
  ], caveat),
];
