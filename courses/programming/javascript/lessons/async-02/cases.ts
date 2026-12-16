// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: '0 ms delay',
    title: 'Zero still queues',
    code: "console.log('A');\nsetTimeout(() => console.log('B'), 0);\nconsole.log('C');",
    mark: ['0'],
    result: 'A\nC\nB',
    say: 'A 0 ms timer still waits until the current synchronous code finishes.',
  },
  {
    name: 'Busy stack',
    title: 'Delay is a minimum',
    code: "const start = performance.now();\nsetTimeout(() => {\n  const elapsed = Math.round(performance.now() - start);\n  console.log('timer ran after >= 10ms:', elapsed >= 10);\n}, 10);\nwhile (performance.now() - start < 25) {}\nconsole.log('loop finished');",
    mark: ['10', '25'],
    result: 'loop finished\ntimer ran after >= 10ms: true',
    say: 'The timer asked for 10 ms, but the 25 ms loop held the stack, so the timer waited.',
  },
  {
    name: 'clearTimeout',
    title: 'Cancel before it fires',
    code: "const id = setTimeout(() => console.log('never runs'), 50);\nclearTimeout(id);\nconsole.log('cancelled');",
    mark: ['clearTimeout(id)'],
    result: 'cancelled',
    say: 'setTimeout returns an id. Passing that id to clearTimeout stops the callback from running.',
  },
  {
    name: 'Accidental call',
    title: 'Calling instead of passing',
    code: "function sayHi() {\n  console.log('hi');\n  return undefined;\n}\nsetTimeout(sayHi(), 100);",
    mark: ['sayHi()'],
    result: 'hi\nTypeError [ERR_INVALID_ARG_TYPE]: The "callback" argument must be of type function. Received undefined',
    say: 'Writing parentheses calls sayHi immediately and passes its return value (undefined) to setTimeout.',
  },
];
