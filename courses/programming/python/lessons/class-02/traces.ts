// Results from real runs with Python 3.14.6.
import { step, trace } from '../../../rust/memory.ts';
import { name } from '../../../names.ts';
import type { Allocation, Field } from '../../../../../src/lib/trace.ts';

const caveat = 'This is a simplified illustration. A real class is an object with its own __dict__, and instances point to their class. Strings are objects too.';
const ref = (key: string, alloc: string): Field => ({ name: key, bytes: 8, to: { alloc }, via: 'shared' });
const textField = (key: string, val: string): Field => ({ name: key, bytes: 8, text: val });
const box = (id: string, cells: Field[]): Allocation => ({ id, state: 'live', cells });
const list = (id: string, ...items: string[]): Allocation => ({
  id,
  state: 'live',
  cells: items.length ? items.map((x) => ({ bytes: 8, text: x })) : [{ bytes: 8, text: 'empty' }],
});

export const traces = [
  trace('Shared class list', `class Team:
    members = []

a = Team()
b = Team()
a.members.append('Ada')
print(b.members)`, [
    step(2, { main: [name('Team', 'C')] }, [box('C', [ref('members', 'L')]), list('L')], 'Team.members is made once when the class runs. It refers to one list.'),
    step(4, { main: [name('Team', 'C'), name('a', 'I1')] }, [box('C', [ref('members', 'L')]), list('L'), box('I1', [{ bytes: 8, text: 'empty' }])], 'a is an empty Team instance. It has no members of its own.'),
    step(5, { main: [name('Team', 'C'), name('a', 'I1'), name('b', 'I2')] }, [box('C', [ref('members', 'L')]), list('L'), box('I1', [{ bytes: 8, text: 'empty' }]), box('I2', [{ bytes: 8, text: 'empty' }])], 'b is another empty Team instance.'),
    step(6, { main: [name('Team', 'C'), name('a', 'I1'), name('b', 'I2')] }, [box('C', [ref('members', 'L')]), list('L', "'Ada'"), box('I1', [{ bytes: 8, text: 'empty' }]), box('I2', [{ bytes: 8, text: 'empty' }])], 'a.members is not on a, so Python finds it on Team and appends to that shared list.'),
    step(7, { main: [name('Team', 'C'), name('a', 'I1'), name('b', 'I2')] }, [box('C', [ref('members', 'L')]), list('L', "'Ada'"), box('I1', [{ bytes: 8, text: 'empty' }]), box('I2', [{ bytes: 8, text: 'empty' }])], 'b.members looks on Team too, and sees the same list.', "['Ada']"),
  ], caveat),
  trace('Per-instance list', `class Team:
    def __init__(self):
        self.members = []

a = Team()
b = Team()
a.members.append('Ada')
print(b.members)`, [
    step(5, { main: [name('a', 'I1')] }, [box('I1', [ref('members', 'L1')]), list('L1')], 'Team() runs __init__, which creates a fresh list and stores it on a.'),
    step(6, { main: [name('a', 'I1'), name('b', 'I2')] }, [box('I1', [ref('members', 'L1')]), list('L1'), box('I2', [ref('members', 'L2')]), list('L2')], 'The second Team() runs __init__ again, giving b its own list.'),
    step(7, { main: [name('a', 'I1'), name('b', 'I2')] }, [box('I1', [ref('members', 'L1')]), list('L1', "'Ada'"), box('I2', [ref('members', 'L2')]), list('L2')], 'a.members.append changes only L1.'),
    step(8, { main: [name('a', 'I1'), name('b', 'I2')] }, [box('I1', [ref('members', 'L1')]), list('L1', "'Ada'"), box('I2', [ref('members', 'L2')]), list('L2')], 'b.members is still empty.', '[]'),
  ], caveat),
  trace('Shadowing on an instance', `class Tag:
    kind = 'note'

a = Tag()
b = Tag()
a.kind = 'warn'
print(a.kind, b.kind)`, [
    step(2, { main: [name('Tag', 'C')] }, [box('C', [textField('kind', "'note'")])], 'Tag holds kind on the class.'),
    step(5, { main: [name('Tag', 'C'), name('a', 'I1'), name('b', 'I2')] }, [box('C', [textField('kind', "'note'")]), box('I1', [{ bytes: 8, text: 'empty' }]), box('I2', [{ bytes: 8, text: 'empty' }])], 'Both a and b start with empty instance dicts.'),
    step(6, { main: [name('Tag', 'C'), name('a', 'I1'), name('b', 'I2')] }, [box('C', [textField('kind', "'note'")]), box('I1', [textField('kind', "'warn'")]), box('I2', [{ bytes: 8, text: 'empty' }])], 'a.kind = ... writes into a, without touching Tag.'),
    step(7, { main: [name('Tag', 'C'), name('a', 'I1'), name('b', 'I2')] }, [box('C', [textField('kind', "'note'")]), box('I1', [textField('kind', "'warn'")]), box('I2', [{ bytes: 8, text: 'empty' }])], 'a reads from its own dict; b still falls back to Tag.', 'warn note'),
  ], caveat),
];
