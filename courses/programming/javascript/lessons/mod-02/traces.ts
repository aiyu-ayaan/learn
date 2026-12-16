// Results from real runs with Node v26.9.0.
import { step, trace, value } from '../../../rust/memory.ts';

const caveat = 'This is a simplified illustration. Real ES modules resolve cycles in two phases: linking exports first, then evaluating bodies depth-first.';

const flag = (name: string, val: string) => value(name, 'boolean', [{ bytes: 1, text: val }]);

export const traces = [
  trace('Cycle broken by visited flag', `const log = [];
function evalModule(name, body) {
  log.push('enter ' + name);
  body();
  log.push('exit ' + name);
}
let loadedA = false, loadedB = false;
function loadA() {
  if (loadedA) return;
  loadedA = true;
  loadB();
  evalModule('a.mjs', () => console.log('running a'));
}
function loadB() {
  if (loadedB) return;
  loadedB = true;
  loadA();
  evalModule('b.mjs', () => console.log('running b'));
}
loadA();
console.log(log.join(' -> '));`, [
    step(7, { main: [flag('loadedA', 'false'), flag('loadedB', 'false')] }, [], 'Neither module has been evaluated yet.'),
    step(20, { main: [flag('loadedA', 'false'), flag('loadedB', 'false')], loadA: [] }, [], 'Entry point requests module A.'),
    step(10, { main: [flag('loadedA', 'true'), flag('loadedB', 'false')], loadA: [] }, [], 'Mark A as visited before running its body, then load its dependency B.'),
    step(16, { main: [flag('loadedA', 'true'), flag('loadedB', 'true')], loadA: [], loadB: [] }, [], 'Mark B as visited, then check B’s dependency A.'),
    step(9, { main: [flag('loadedA', 'true'), flag('loadedB', 'true')], loadA: [], loadB: [], 'loadA (cycle)': [] }, [], 'loadedA is already true, so the cycle stops immediately instead of looping forever.'),
    step(18, { main: [flag('loadedA', 'true'), flag('loadedB', 'true')], loadA: [], loadB: [] }, [], 'B finishes evaluating first because A paused to load B.', 'running b'),
    step(12, { main: [flag('loadedA', 'true'), flag('loadedB', 'true')], loadA: [] }, [], 'Control returns to A, which now runs its own body.', 'running b\nrunning a'),
    step(21, { main: [flag('loadedA', 'true'), flag('loadedB', 'true')] }, [], 'B entered and exited before A finished.', 'running b\nrunning a\nenter b.mjs -> exit b.mjs -> enter a.mjs -> exit a.mjs'),
  ], caveat),
];
