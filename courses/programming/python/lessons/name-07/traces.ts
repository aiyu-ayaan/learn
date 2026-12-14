import { step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';
import type { Local } from '../../../../../src/lib/trace.ts';

const caveat = 'This is a simplified illustration. The default belongs to the function object. It is drawn as a row of its own, and the texts are drawn inside the list.';
const L = (id: string, ...items: string[]) => object(id, items.length ? items : ['empty'], 5);
const def: Local = name('default', 'A', { name: 'default of basket' });
const none: Local = { ...def, fields: [{ name: 'ref', bytes: 8, text: 'None' }] };
const p = (alloc: string) => name('basket', alloc);

export const traces = [
  trace('basket=[]', `def add(item, basket=[]):
    basket.append(item)
    return basket

print(add('tea'))
print(add('milk'))`, [
    step(1, { add: [def] }, [L('A')], 'def runs once. It makes one empty list and keeps it with the function.'),
    step(2, { add: [def], 'call 1': [p('A')] }, [L('A', 'tea')], 'You passed no basket, so the parameter refers to the kept list. tea goes in there.'),
    step(5, { add: [def] }, [L('A', 'tea')], 'The call is over. The list is not, because the function still has it.', "['tea']"),
    step(2, { add: [def], 'call 2': [p('A')] }, [L('A', 'tea', 'milk')], 'The second call gets the same list, with the tea in it.', "['tea']"),
    step(6, { add: [def] }, [L('A', 'tea', 'milk')], 'You wanted a new basket, and got the old one.', "['tea']\n['tea', 'milk']"),
  ], caveat),
  trace('basket=None', `def add(item, basket=None):
    if basket is None:
        basket = []
    basket.append(item)
    return basket

print(add('tea'))
print(add('milk'))`, [
    step(1, { add: [none] }, [], 'def runs once, and keeps None. None cannot change.'),
    step(4, { add: [none], 'call 1': [p('A')] }, [L('A', 'tea')], 'The line in the body makes a new list for this call.'),
    step(7, { add: [none] }, [], 'After printing, nothing refers to the list, and it is freed.', "['tea']"),
    step(4, { add: [none], 'call 2': [p('B')] }, [L('B', 'milk')], 'The next call runs the body again, so it makes another list.', "['tea']"),
    step(8, { add: [none] }, [], 'Each call had its own basket.', "['tea']\n['milk']"),
  ], caveat),
];
