// Results from real runs with javac 21.0.13.1.
import { int as number, step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const int = (n: string, v: number, extra = {}) => number(n, v, { type: 'int', ...extra });
const err = object('E', ['bad port: 70000'], 1);
const caveat = 'One square is one byte. This is an illustration: stack frames and the exception object are simplified, and line numbers match the snippet.';

export const traces = [
  trace('Caught in main', `static int parsePort(String s) {
    int n = Integer.parseInt(s);
    if (n < 1 || n > 65535) throw new IllegalArgumentException("bad port: " + n);
    return n;
}
static int readConfig(String s) {
    int port = parsePort(s);
    System.out.println("using " + port);
    return port;
}
public static void main(String[] args) {
    try {
        int p = readConfig("70000");
        System.out.println(p);
    } catch (IllegalArgumentException e) {
        System.out.println("caught: " + e.getMessage());
    }
}`, [
    step(13, { main: [] }, [], 'main enters the try block and calls readConfig("70000").'),
    step(7, { main: [], readConfig: [] }, [], 'readConfig gets a frame and calls parsePort("70000").'),
    step(2, { main: [], readConfig: [], parsePort: [int('n', 70000)] }, [], 'parsePort parses "70000" into n.'),
    step(3, { main: [], readConfig: [], parsePort: [int('n', 70000)] }, [err], '70000 is out of range, so parsePort creates an exception on the heap and throws it.'),
    step(7, { main: [], readConfig: [] }, [err], 'parsePort has no catch, so its frame is popped. readConfig has no catch either; line 8 never runs.'),
    step(15, { main: [name('e', 'E')] }, [err], 'readConfig is popped. main has a matching catch, so e receives the exception reference.'),
    step(16, { main: [name('e', 'E')] }, [err], 'The catch block reads the message and prints it.', 'caught: bad port: 70000'),
  ], caveat),
  trace('Normal return', `static int parsePort(String s) {
    int n = Integer.parseInt(s);
    if (n < 1 || n > 65535) throw new IllegalArgumentException("bad port: " + n);
    return n;
}
static int readConfig(String s) {
    int port = parsePort(s);
    System.out.println("using " + port);
    return port;
}
public static void main(String[] args) {
    try {
        int p = readConfig("8080");
        System.out.println(p);
    } catch (IllegalArgumentException e) {
        System.out.println("caught: " + e.getMessage());
    }
}`, [
    step(13, { main: [] }, [], 'main enters the try block and calls readConfig("8080").'),
    step(7, { main: [], readConfig: [] }, [], 'readConfig gets a frame and calls parsePort("8080").'),
    step(2, { main: [], readConfig: [], parsePort: [int('n', 8080)] }, [], 'parsePort parses "8080" into n.'),
    step(4, { main: [], readConfig: [], parsePort: [int('n', 8080)] }, [], '8080 is valid, so parsePort returns normally.'),
    step(8, { main: [], readConfig: [int('port', 8080)] }, [], 'readConfig receives 8080 and prints it.', 'using 8080'),
    step(14, { main: [int('p', 8080)] }, [], 'readConfig returns 8080 to p, and main prints it. The catch block is skipped.', 'using 8080\n8080'),
  ], caveat),
];
