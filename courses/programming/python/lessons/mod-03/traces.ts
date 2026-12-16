// Results from real runs with Python 3.14.6.
import { step, trace } from '../../../rust/memory.ts';
import { name } from '../../../names.ts';
import type { Allocation, Field } from '../../../../../src/lib/trace.ts';

const caveat = 'This is a simplified illustration. A single-file loader registers each module in sys.modules before running its body, just as Python does.';
const ref = (key: string, alloc: string): Field => ({ name: key, bytes: 8, to: { alloc }, via: 'shared' });
const dict = (id: string, cells: Field[]): Allocation => ({ id, state: 'live', cells });
const modObj = (id: string, cells: Field[]): Allocation => ({ id, state: 'live', cells });

export const traces = [
  trace('Half-finished module', `import sys, types

def run_users(mod):
    mod.role = 'admin'
    orders = load('orders', run_orders)
    mod.name = 'Ada'

def run_orders(mod):
    users = load('users', run_users)
    print(users.role, hasattr(users, 'name'))

def load(key, body):
    if key in sys.modules:
        return sys.modules[key]
    mod = types.ModuleType(key)
    sys.modules[key] = mod
    body(mod)
    return mod

load('users', run_users)`, [
    step(1, { main: [name('sys.modules', 'M')] }, [dict('M', [{ bytes: 8, text: 'empty' }])], 'sys.modules is empty when loading starts.'),
    step(4, { main: [name('sys.modules', 'M')], run_users: [name('mod', 'U')] }, [dict('M', [ref("'users'", 'U')]), modObj('U', [{ name: 'role', bytes: 8, text: "'admin'" }])], 'users is registered in sys.modules and sets role, before name is set.'),
    step(9, { main: [name('sys.modules', 'M')], run_users: [name('mod', 'U')], run_orders: [name('users', 'U'), name('mod', 'O')] }, [dict('M', [ref("'users'", 'U'), ref("'orders'", 'O')]), modObj('U', [{ name: 'role', bytes: 8, text: "'admin'" }]), modObj('O', [{ bytes: 8, text: 'empty' }])], 'orders asks for users and gets the half-finished object from sys.modules: role exists, name does not.'),
    step(6, { main: [name('sys.modules', 'M')] }, [dict('M', [ref("'users'", 'U'), ref("'orders'", 'O')]), modObj('U', [{ name: 'role', bytes: 8, text: "'admin'" }, { name: 'name', bytes: 8, text: "'Ada'" }]), modObj('O', [{ bytes: 8, text: 'empty' }])], 'After orders returns, users finishes and sets name.', 'admin False'),
  ], caveat),
  trace('Break the cycle', `import sys, types

def run_users(mod):
    mod.name = 'Ada'
    orders = load('orders', run_orders)

def run_orders(mod):
    mod.tag = '#1'

def load(key, body):
    if key in sys.modules:
        return sys.modules[key]
    mod = types.ModuleType(key)
    sys.modules[key] = mod
    body(mod)
    return mod

u = load('users', run_users)
print(u.name, sys.modules['orders'].tag)`, [
    step(1, { main: [name('sys.modules', 'M')] }, [dict('M', [{ bytes: 8, text: 'empty' }])], 'sys.modules is empty at the start.'),
    step(4, { main: [name('sys.modules', 'M')], run_users: [name('mod', 'U')] }, [dict('M', [ref("'users'", 'U')]), modObj('U', [{ name: 'name', bytes: 8, text: "'Ada'" }])], 'users sets name and then loads orders.'),
    step(8, { main: [name('sys.modules', 'M')], run_users: [name('mod', 'U')], run_orders: [name('mod', 'O')] }, [dict('M', [ref("'users'", 'U'), ref("'orders'", 'O')]), modObj('U', [{ name: 'name', bytes: 8, text: "'Ada'" }]), modObj('O', [{ name: 'tag', bytes: 8, text: "'#1'" }])], 'orders does not import users back, so both modules finish cleanly.'),
    step(19, { main: [name('sys.modules', 'M'), name('u', 'U')] }, [dict('M', [ref("'users'", 'U'), ref("'orders'", 'O')]), modObj('U', [{ name: 'name', bytes: 8, text: "'Ada'" }]), modObj('O', [{ name: 'tag', bytes: 8, text: "'#1'" }])], 'Both modules are complete in sys.modules.', 'Ada #1'),
  ], caveat),
];
