// Results from real runs with Python 3.14.6.
import { step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';
import type { Local } from '../../../../../src/lib/trace.ts';

const caveat = 'This is a simplified illustration. Decorator calls happen when def finishes, before the decorated function is ever called.';
const val = (id: string, label: string, text: string | number): Local => ({
  id,
  name: label,
  type: '',
  state: 'live',
  fields: [{ bytes: 8, text: String(text) }],
});

export const traces = [
  trace('What @log does', `def log(fn):
    def wrapper(*args, **kwargs):
        print("calling", fn.__name__)
        return fn(*args, **kwargs)
    return wrapper

@log
def greet(name):
    return f"hi {name}"

print(greet("Ada"))
print(greet.__name__)`, [
    step(8, { main: [name('log', 'L'), name('greet', 'G')] }, [object('L', ['<fn log>'], 3), object('G', ['<fn greet>'], 3)], 'def greet creates the original function object G.'),
    step(1, { main: [name('log', 'L'), name('greet', 'G')], log: [name('log.fn', 'G')] }, [object('L', ['<fn log>'], 3), object('G', ['<fn greet>'], 3)], '@log immediately calls log(greet) with fn pointing to G.'),
    step(5, { main: [name('log', 'L'), name('greet', 'W')] }, [object('L', ['<fn log>'], 3), object('G', ['<fn greet>'], 3), object('W', ['<fn wrapper>', 'fn->G'], 3)], 'log returns wrapper W (which closes over G), and greet is rebound to W.'),
    step(11, { main: [name('log', 'L'), name('greet', 'W')], wrapper: [val('w.args', 'args', "('Ada',)")] }, [object('L', ['<fn log>'], 3), object('G', ['<fn greet>'], 3), object('W', ['<fn wrapper>', 'fn->G'], 3)], 'Calling greet("Ada") runs wrapper W.'),
    step(3, { main: [name('log', 'L'), name('greet', 'W')], wrapper: [val('w.args', 'args', "('Ada',)")] }, [object('L', ['<fn log>'], 3), object('G', ['<fn greet>'], 3), object('W', ['<fn wrapper>', 'fn->G'], 3)], 'wrapper prints the original function name from fn.__name__.', 'calling greet'),
    step(8, { main: [name('log', 'L'), name('greet', 'W')], wrapper: [val('w.args', 'args', "('Ada',)")], greet: [val('g.name', 'name', 'Ada')] }, [object('L', ['<fn log>'], 3), object('G', ['<fn greet>'], 3), object('W', ['<fn wrapper>', 'fn->G'], 3)], 'wrapper calls the original G("Ada"), which returns "hi Ada".', 'calling greet'),
    step(11, { main: [name('log', 'L'), name('greet', 'W')] }, [object('L', ['<fn log>'], 3), object('G', ['<fn greet>'], 3), object('W', ['<fn wrapper>', 'fn->G'], 3)], 'print shows the returned greeting.', 'calling greet\nhi Ada'),
    step(12, { main: [name('log', 'L'), name('greet', 'W')] }, [object('L', ['<fn log>'], 3), object('G', ['<fn greet>'], 3), object('W', ['<fn wrapper>', 'fn->G'], 3)], 'Because greet now points to W, greet.__name__ is "wrapper".', 'calling greet\nhi Ada\nwrapper'),
  ], caveat),
  trace('With @functools.wraps', `import functools

def log(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        print("calling", fn.__name__)
        return fn(*args, **kwargs)
    return wrapper

@log
def greet(name):
    return f"hi {name}"

print(greet("Ada"))
print(greet.__name__)`, [
    step(11, { main: [name('log', 'L'), name('greet', 'G')] }, [object('L', ['<fn log>'], 3), object('G', ['<fn greet>'], 3)], 'def greet creates function object G.'),
    step(4, { main: [name('log', 'L'), name('greet', 'G')], log: [name('log.fn', 'G')] }, [object('L', ['<fn log>'], 3), object('G', ['<fn greet>'], 3)], 'Inside log, @functools.wraps(fn) copies __name__ and metadata from G onto wrapper.'),
    step(8, { main: [name('log', 'L'), name('greet', 'W')] }, [object('L', ['<fn log>'], 3), object('G', ['<fn greet>'], 3), object('W', ['<fn greet>', 'fn->G'], 3)], 'greet is rebound to W, which now wears G\'s __name__.'),
    step(14, { main: [name('log', 'L'), name('greet', 'W')] }, [object('L', ['<fn log>'], 3), object('G', ['<fn greet>'], 3), object('W', ['<fn greet>', 'fn->G'], 3)], 'greet("Ada") logs and returns "hi Ada".', 'calling greet\nhi Ada'),
    step(15, { main: [name('log', 'L'), name('greet', 'W')] }, [object('L', ['<fn log>'], 3), object('G', ['<fn greet>'], 3), object('W', ['<fn greet>', 'fn->G'], 3)], 'greet.__name__ is now "greet".', 'calling greet\nhi Ada\ngreet'),
  ], caveat),
];
