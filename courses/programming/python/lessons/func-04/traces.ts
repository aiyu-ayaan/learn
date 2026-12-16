// Results from real runs with Python 3.14.6.
import { step, trace } from '../../../rust/memory.ts';
import type { Local } from '../../../../../src/lib/trace.ts';

const caveat = 'This is a simplified illustration. Python decides which names are local when compiling each function, before any line runs.';
const val = (id: string, name: string, text: string | number): Local => ({
  id,
  name,
  type: '',
  state: 'live',
  fields: [{ bytes: 8, text: String(text) }],
});

export const traces = [
  trace('Reading a global', `count = 0
def show():
    print(count)

show()`, [
    step(1, { main: [val('main.count', 'count', 0)] }, [], 'main binds count to 0.'),
    step(5, { main: [val('main.count', 'count', 0)] }, [], 'main calls show().'),
    step(3, { main: [val('main.count', 'count', 0)], show: [] }, [], 'show has no assignment to count, so count is not local. Python reads main\'s count.', '0'),
    step(5, { main: [val('main.count', 'count', 0)] }, [], 'show returns.', '0'),
  ], caveat),
  trace('With global count', `count = 0
def step():
    global count
    count = count + 1
    print(count)

step()`, [
    step(1, { main: [val('main.count', 'count', 0)] }, [], 'main binds count to 0.'),
    step(7, { main: [val('main.count', 'count', 0)] }, [], 'main calls step().'),
    step(4, { main: [val('main.count', 'count', 1)], step: [] }, [], 'global count tells Python not to make count local. step rebinds main\'s count to 1.'),
    step(5, { main: [val('main.count', 'count', 1)], step: [] }, [], 'print(count) reads the updated global count.', '1'),
    step(7, { main: [val('main.count', 'count', 1)] }, [], 'step returns and main\'s count is 1.', '1'),
  ], caveat),
  trace('Use a new local name', `count = 0
def step():
    next_count = count + 1
    print(count, next_count)

step()`, [
    step(1, { main: [val('main.count', 'count', 0)] }, [], 'main binds count to 0.'),
    step(6, { main: [val('main.count', 'count', 0)] }, [], 'main calls step().'),
    step(3, { main: [val('main.count', 'count', 0)], step: [val('step.next_count', 'next_count', 1)] }, [], 'count is only read, so it stays global. next_count is assigned, so it is local.'),
    step(4, { main: [val('main.count', 'count', 0)], step: [val('step.next_count', 'next_count', 1)] }, [], 'print reads global count (0) and local next_count (1).', '0 1'),
    step(6, { main: [val('main.count', 'count', 0)] }, [], 'step returns. main\'s count is unchanged.', '0 1'),
  ], caveat),
];
