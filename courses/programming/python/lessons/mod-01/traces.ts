// Results from real runs with Python 3.14.6.
import { step, trace } from '../../../rust/memory.ts';
import { name } from '../../../names.ts';
import type { Allocation, Field } from '../../../../../src/lib/trace.ts';

const caveat = 'This is a simplified illustration. A single-file helper simulates sys.modules as a dict of module objects so you can watch the cache check.';
const ref = (key: string, alloc: string): Field => ({ name: key, bytes: 8, to: { alloc }, via: 'shared' });
const dict = (id: string, cells: Field[]): Allocation => ({ id, state: 'live', cells });
const modObj = (id: string, cells: Field[]): Allocation => ({ id, state: 'live', cells });

export const traces = [
  trace('Import runs a file once', `import sys, types

def load_config():
    if 'config' in sys.modules:
        return sys.modules['config']
    mod = types.ModuleType('config')
    sys.modules['config'] = mod
    print('loading config')
    mod.port = 8080
    return mod

a = load_config()
b = load_config()
print(a is b, b.port)`, [
    step(1, { main: [name('sys.modules', 'M')] }, [dict('M', [{ bytes: 8, text: 'empty' }])], 'Before the first import, config is not in sys.modules.'),
    step(12, { main: [name('sys.modules', 'M'), name('a', 'C')] }, [dict('M', [ref("'config'", 'C')]), modObj('C', [{ name: 'port', bytes: 8, text: '8080' }])], 'load_config creates the module, caches it in sys.modules, runs its body once, and binds a.'),
    step(13, { main: [name('sys.modules', 'M'), name('a', 'C'), name('b', 'C')] }, [dict('M', [ref("'config'", 'C')]), modObj('C', [{ name: 'port', bytes: 8, text: '8080' }])], 'The second call finds config in sys.modules and returns the same object without running the body again.'),
    step(14, { main: [name('sys.modules', 'M'), name('a', 'C'), name('b', 'C')] }, [dict('M', [ref("'config'", 'C')]), modObj('C', [{ name: 'port', bytes: 8, text: '8080' }])], 'a and b refer to the same module object.', 'loading config\nTrue 8080'),
  ], caveat),
  trace('Reload runs it again', `import sys, types

def load_config(reload=False):
    if 'config' in sys.modules and not reload:
        return sys.modules['config']
    mod = sys.modules.setdefault('config', types.ModuleType('config'))
    print('loading config')
    mod.port = 8080
    return mod

a = load_config()
b = load_config(reload=True)
print(a is b, b.port)`, [
    step(1, { main: [name('sys.modules', 'M')] }, [dict('M', [{ bytes: 8, text: 'empty' }])], 'sys.modules has no entry for config yet.'),
    step(11, { main: [name('sys.modules', 'M'), name('a', 'C')] }, [dict('M', [ref("'config'", 'C')]), modObj('C', [{ name: 'port', bytes: 8, text: '8080' }])], 'The first call creates the module in sys.modules and prints loading config.'),
    step(12, { main: [name('sys.modules', 'M'), name('a', 'C'), name('b', 'C')] }, [dict('M', [ref("'config'", 'C')]), modObj('C', [{ name: 'port', bytes: 8, text: '8080' }])], 'reload=True runs the module body again on the existing module object.'),
    step(13, { main: [name('sys.modules', 'M'), name('a', 'C'), name('b', 'C')] }, [dict('M', [ref("'config'", 'C')]), modObj('C', [{ name: 'port', bytes: 8, text: '8080' }])], 'The body ran twice, and a and b still point to the same object.', 'loading config\nloading config\nTrue 8080'),
  ], caveat),
];
