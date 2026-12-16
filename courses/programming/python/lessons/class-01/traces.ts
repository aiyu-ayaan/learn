// Results from real runs with Python 3.14.6.
import { step, trace } from '../../../rust/memory.ts';
import { name } from '../../../names.ts';
import type { Allocation, Field } from '../../../../../src/lib/trace.ts';

const caveat = 'This is a simplified illustration. A real instance holds a pointer to its class and its __dict__ as a separate dict object, and strings are objects too. Neither is drawn.';
const textField = (key: string, val: string): Field => ({ name: key, bytes: 8, text: val });
const inst = (id: string, cells: Field[]): Allocation => ({ id, state: 'live', cells });

export const traces = [
  trace('Two instances', `class Dog:
    def __init__(self, name):
        self.name = name

a = Dog('Rex')
b = Dog('Dot')
print(a.name, b.name)`, [
    step(5, { main: [], __init__: [name('self', 'D1')] }, [inst('D1', [{ bytes: 8, text: 'empty' }])], "Dog('Rex') makes a new Dog object and calls __init__ with self referring to it."),
    step(3, { main: [], __init__: [name('self', 'D1')] }, [inst('D1', [textField('name', "'Rex'")])], "self.name = name stores 'Rex' in this instance's dict."),
    step(5, { main: [name('a', 'D1')] }, [inst('D1', [textField('name', "'Rex'")])], '__init__ finishes, and a refers to the first Dog.'),
    step(6, { main: [name('a', 'D1')], __init__: [name('self', 'D2')] }, [inst('D1', [textField('name', "'Rex'")]), inst('D2', [{ bytes: 8, text: 'empty' }])], "Dog('Dot') makes a second Dog object. self refers to the new one."),
    step(3, { main: [name('a', 'D1')], __init__: [name('self', 'D2')] }, [inst('D1', [textField('name', "'Rex'")]), inst('D2', [textField('name', "'Dot'")])], "self.name = name writes into the second instance, leaving the first untouched."),
    step(6, { main: [name('a', 'D1'), name('b', 'D2')] }, [inst('D1', [textField('name', "'Rex'")]), inst('D2', [textField('name', "'Dot'")])], 'b refers to the second Dog.', ),
    step(7, { main: [name('a', 'D1'), name('b', 'D2')] }, [inst('D1', [textField('name', "'Rex'")]), inst('D2', [textField('name', "'Dot'")])], 'Each instance has its own name.', 'Rex Dot'),
  ], caveat),
  trace('The instance dict', `class Dog:
    def __init__(self, name):
        self.name = name

d = Dog('Rex')
d.age = 4
print(d.__dict__)`, [
    step(5, { main: [name('d', 'D1')] }, [inst('D1', [textField('name', "'Rex'")])], "Dog('Rex') builds the instance and sets 'name'."),
    step(6, { main: [name('d', 'D1')] }, [inst('D1', [textField('name', "'Rex'"), textField('age', '4')])], "d.age = 4 adds a new key to d's own dict."),
    step(7, { main: [name('d', 'D1')] }, [inst('D1', [textField('name', "'Rex'"), textField('age', '4')])], 'd.__dict__ shows all attributes stored on d.', "{'name': 'Rex', 'age': 4}"),
  ], caveat),
];
