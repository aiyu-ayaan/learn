import { step, trace, value } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const caveat = 'This is a simplified illustration. The loop keeps a hidden iterator that is not drawn. Numbers are drawn inside their name, but in Python they are objects too, and a list stores references to them.';
const show = (id: string, text: string | number) => value(id, '', [{ bytes: 8, text: String(text) }]);
const A = object('A', [4, 7, 9], 2);
const nums = name('nums', 'A');

export const traces = [
  trace('while', `n = 2
while n > 0:
    print(n)
    n -= 1
print('go')`, [
    step(1, { main: [show('n', 2)] }, [], 'n is 2.'),
    step(2, { main: [show('n', 2)] }, [], 'The test n > 0 is true, so the block runs.'),
    step(3, { main: [show('n', 2)] }, [], 'print shows n.', '2'),
    step(4, { main: [show('n', 1)] }, [], 'n is made smaller. Nothing else changes the test, so this line must.'),
    step(2, { main: [show('n', 1)] }, [], 'Back at the top, Python works out the test again. It is true.'),
    step(3, { main: [show('n', 1)] }, [], 'print shows n.', '2\n1'),
    step(4, { main: [show('n', 0)] }, [], 'n is 0.'),
    step(2, { main: [show('n', 0)] }, [], 'The test is false. The loop ends, and the block does not run again.'),
    step(5, { main: [show('n', 0)] }, [], 'The program goes on with the line after the loop.', '2\n1\ngo'),
  ], caveat),
  trace('break and else', `nums = [4, 7, 9]
for n in nums:
    if n % 2 == 1:
        print('odd', n)
        break
else:
    print('none')`, [
    step(1, { main: [nums] }, [A], 'A list is made.'),
    step(2, { main: [nums, show('n', 4)] }, [A], 'The loop takes 4.'),
    step(3, { main: [nums, show('n', 4)] }, [A], '4 % 2 is 0, so the test is false. The block is skipped.'),
    step(2, { main: [nums, show('n', 7)] }, [A], 'The loop takes 7.'),
    step(3, { main: [nums, show('n', 7)] }, [A], '7 % 2 is 1, so the test is true.'),
    step(4, { main: [nums, show('n', 7)] }, [A], 'print shows the odd number.', 'odd 7'),
    step(5, { main: [nums, show('n', 7)] }, [A], 'break leaves the loop at once. 9 is never looked at, and the else block does not run.', 'odd 7'),
  ], caveat),
];
