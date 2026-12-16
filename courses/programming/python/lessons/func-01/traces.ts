// Results from real runs with Python 3.14.6.
import { step, trace } from '../../../rust/memory.ts';
import type { Local } from '../../../../../src/lib/trace.ts';

const caveat = 'This is a simplified illustration. Numbers and function objects live on the heap too, and each frame holds a reference to them.';
const val = (id: string, name: string, text: string | number): Local => ({
  id,
  name,
  type: '',
  state: 'live',
  fields: [{ bytes: 8, text: String(text) }],
});

export const traces = [
  trace('Two frames on the stack', `def add_tax(price):
    tax = price * 0.1
    return price + tax

def bill(item):
    total = add_tax(item)
    return total

print(bill(20))`, [
    step(9, { main: [] }, [], 'The two def lines created functions. Now main calls bill(20).'),
    step(5, { main: [], bill: [val('bill.item', 'item', 20)] }, [], 'A frame for bill is pushed onto the stack with item = 20.'),
    step(6, { main: [], bill: [val('bill.item', 'item', 20)] }, [], 'bill calls add_tax(item) and pauses to wait for its answer.'),
    step(1, { main: [], bill: [val('bill.item', 'item', 20)], add_tax: [val('add_tax.price', 'price', 20)] }, [], 'A second frame, for add_tax, sits on top with price = 20.'),
    step(2, { main: [], bill: [val('bill.item', 'item', 20)], add_tax: [val('add_tax.price', 'price', 20), val('add_tax.tax', 'tax', 2.0)] }, [], 'tax is created inside the add_tax frame.'),
    step(3, { main: [], bill: [val('bill.item', 'item', 20)], add_tax: [val('add_tax.price', 'price', 20), val('add_tax.tax', 'tax', 2.0)] }, [], 'add_tax returns 22.0. Its frame is about to leave the stack.'),
    step(6, { main: [], bill: [val('bill.item', 'item', 20), val('bill.total', 'total', 22.0)] }, [], 'add_tax is gone. bill resumes and binds total to 22.0.'),
    step(7, { main: [], bill: [val('bill.item', 'item', 20), val('bill.total', 'total', 22.0)] }, [], 'bill returns 22.0 and its frame leaves the stack.'),
    step(9, { main: [] }, [], 'main receives 22.0 and prints it.', '22.0'),
  ], caveat),
  trace('Same name, different frames', `def bump(x):
    x = x + 1
    return x

x = 10
y = bump(x)
print(x, y)`, [
    step(5, { main: [val('main.x', 'x', 10)] }, [], 'main binds x to 10.'),
    step(6, { main: [val('main.x', 'x', 10)] }, [], 'main calls bump(x) and waits for the result.'),
    step(1, { main: [val('main.x', 'x', 10)], bump: [val('bump.x', 'x', 10)] }, [], 'bump gets its own frame with its own local name x.'),
    step(2, { main: [val('main.x', 'x', 10)], bump: [val('bump.x', 'x', 11)] }, [], 'bump rebinds its own x to 11. main\'s x stays 10.'),
    step(3, { main: [val('main.x', 'x', 10)], bump: [val('bump.x', 'x', 11)] }, [], 'bump returns 11. Its frame is removed.'),
    step(6, { main: [val('main.x', 'x', 10), val('main.y', 'y', 11)] }, [], 'main binds y to the returned 11.'),
    step(7, { main: [val('main.x', 'x', 10), val('main.y', 'y', 11)] }, [], 'print sees main\'s x (10) and y (11).', '10 11'),
  ], caveat),
];
