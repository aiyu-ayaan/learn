// Results from real runs with Python 3.14.6.
import { step, trace } from '../../../rust/memory.ts';
import type { Local } from '../../../../../src/lib/trace.ts';

const caveat = 'This is a simplified illustration. String and exception objects live on the heap too, and each frame holds a reference to them.';
const val = (id: string, name: string, text: string | number): Local => ({
  id,
  name,
  type: '',
  state: 'live',
  fields: [{ bytes: 8, text: String(text) }],
});

export const traces = [
  trace('Unwinding to a caller', `def parse_port(text):
    port = int(text)
    return port

def load_port(raw):
    value = parse_port(raw)
    return value

try:
    port = load_port("abc")
    print("using", port)
except ValueError:
    print("using default 8080")`, [
    step(9, { main: [] }, [], 'main enters the try block.'),
    step(10, { main: [] }, [], 'main calls load_port("abc") and waits for an answer.'),
    step(5, { main: [], load_port: [val('load_port.raw', 'raw', '"abc"')] }, [], 'A frame for load_port is pushed onto the stack with raw = "abc".'),
    step(6, { main: [], load_port: [val('load_port.raw', 'raw', '"abc"')] }, [], 'load_port calls parse_port(raw) and waits.'),
    step(1, { main: [], load_port: [val('load_port.raw', 'raw', '"abc"')], parse_port: [val('parse_port.text', 'text', '"abc"')] }, [], 'A frame for parse_port sits on top with text = "abc".'),
    step(2, { main: [], load_port: [val('load_port.raw', 'raw', '"abc"')], parse_port: [val('parse_port.text', 'text', '"abc"')] }, [], 'int("abc") raises ValueError. parse_port has no try block, so line 3 never runs.'),
    step(6, { main: [], load_port: [val('load_port.raw', 'raw', '"abc"')] }, [], 'parse_port is unwound and removed. load_port has no try block either, so it stops on line 6.'),
    step(10, { main: [] }, [], 'load_port is unwound. The ValueError reaches the try block in main.'),
    step(12, { main: [] }, [], 'except ValueError catches the exception. Line 11 is skipped.'),
    step(13, { main: [] }, [], 'The except block runs and prints the fallback.', 'using default 8080'),
  ], caveat),
  trace('Raising your own error', `def parse_port(text):
    if not text.isdigit():
        raise ValueError("not a number")
    return int(text)

try:
    port = parse_port("-5")
    print("port:", port)
except ValueError:
    print("bad port")`, [
    step(6, { main: [] }, [], 'main enters the try block.'),
    step(7, { main: [] }, [], 'main calls parse_port("-5").'),
    step(1, { main: [], parse_port: [val('parse_port.text', 'text', '"-5"')] }, [], 'A frame for parse_port is pushed with text = "-5".'),
    step(2, { main: [], parse_port: [val('parse_port.text', 'text', '"-5"')] }, [], '"-5".isdigit() is False, so the if branch runs.'),
    step(3, { main: [], parse_port: [val('parse_port.text', 'text', '"-5"')] }, [], 'raise creates a ValueError and stops parse_port immediately. Line 4 never runs.'),
    step(7, { main: [] }, [], 'The parse_port frame is unwound. ValueError arrives at the try block in main.'),
    step(9, { main: [] }, [], 'except ValueError catches it, skipping print("port:", port).'),
    step(10, { main: [] }, [], 'The except block runs and prints the message.', 'bad port'),
  ], caveat),
];
