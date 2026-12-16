// Results from real runs with javac 21.0.13.1.
import { int as number, step, trace } from '../../../rust/memory.ts';
import { object } from '../../../names.ts';

const int = (n: string, v: number, extra = {}) => number(n, v, { type: 'int', ...extra });
const err = object('E', ['boom'], 1);
const caveat = 'One square is one byte. This is an illustration: the exception object is simplified, and line numbers match the snippet.';

export const traces = [
  trace('return in finally', `static int f() {
    try {
        throw new IllegalStateException("boom");
    } finally {
        return 42;
    }
}
public static void main(String[] args) {
    System.out.println(f());
}`, [
    step(9, { main: [] }, [], 'main calls f().'),
    step(3, { main: [], f: [] }, [err], 'try creates IllegalStateException("boom") and starts unwinding.'),
    step(5, { main: [], f: [] }, [err], 'Before f exits, finally runs. return 42 replaces the abrupt throw with a normal return.'),
    step(9, { main: [int('result', 42)] }, [], 'The exception is discarded. main receives 42 and prints it.', '42'),
  ], caveat),
  trace('Cleanup only', `static int f() {
    try {
        throw new IllegalStateException("boom");
    } finally {
        System.out.println("cleanup");
    }
}
public static void main(String[] args) {
    try {
        System.out.println(f());
    } catch (IllegalStateException e) {
        System.out.println("caught: " + e.getMessage());
    }
}`, [
    step(10, { main: [] }, [], 'main enters try and calls f().'),
    step(3, { main: [], f: [] }, [err], 'try throws IllegalStateException("boom").'),
    step(5, { main: [], f: [] }, [err], 'finally runs cleanup without returning or throwing.', 'cleanup'),
    step(12, { main: [] }, [err], 'The exception keeps unwinding and is caught in main.', 'cleanup\ncaught: boom'),
  ], caveat),
];
