// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'connect & broadcast',
    title: 'Every connected client receives the message',
    code: 'adaOut.println("hello");\nString msgAda = adaIn.readLine();\nString msgBob = bobIn.readLine();',
    mark: ['adaOut.println("hello")'],
    result: 'ada got: [ada] hello\nbob got: [ada] hello',
    say: 'The server virtual thread for ada calls room.broadcast("[ada] hello"), writing to every PrintWriter in the room.',
  },
  {
    name: 'disconnect',
    title: 'Closing a socket removes its writer in finally',
    code: 'try (Socket bob = new Socket("127.0.0.1", port)) {\n    ...\n} // bob closes\nassert room.size() == 1;',
    mark: ['room.size() == 1'],
    result: 'room.size() == 1',
    say: 'When bob closes, in.readLine() returns null and the finally block calls room.leave(out).',
  },
  {
    name: 'send after leave',
    title: 'Remaining clients keep receiving after a peer leaves',
    code: 'adaOut.println("still here");\nString afterLeave = adaIn.readLine();\nSystem.out.println("after leave: " + afterLeave);',
    mark: ['"still here"'],
    result: 'after leave: [ada] still here',
    say: 'Because bob was removed from writers, broadcasting to ada succeeds cleanly.',
  },
];
