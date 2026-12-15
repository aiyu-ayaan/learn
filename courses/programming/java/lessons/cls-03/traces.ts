import { int as number, step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';
import type { Allocation, Local } from '../../../../../src/lib/trace.ts';

const int = (n: string, v: number, extra = {}) => number(n, v, { type: 'int', ...extra });
const ticket = (id: string, n: number): Allocation => ({ id, state: 'live', cells: [{ name: 'number', bytes: 4, text: String(n) }] });
const unset: Local = { id: 'NAME', name: 'NAME', type: '', state: 'live', fields: [{ name: 'ref', bytes: 8, text: 'null' }] };
const caveat = 'One square is one byte. This is an illustration: the header of an object is not drawn, and the static fields are drawn as a frame of their own, although the JVM keeps them with the class and not on the stack.';
const T = 'Ticket (class)';
const made = (n: number) => ({ [T]: [int('made', n)] });

export const traces = [
  trace('One counter for the class', `static class Ticket {
    static int made = 0;
    final int number;

    Ticket() {
        made++;
        number = made;
    }
}

public static void main(String[] args) {
    Ticket a = new Ticket();
    Ticket b = new Ticket();
    System.out.println(a.number + " " + b.number + " " + Ticket.made);
}`, [
    step(12, { ...made(0), main: [] }, [], 'The first use of Ticket prepares the class. The static field made is created once, and set to 0.'),
    step(5, { ...made(0), main: [], Ticket: [name('this', 'A')] }, [ticket('A', 0)], 'new makes an object and calls the constructor. number is a field of the object, so it is 0 for now.'),
    step(6, { ...made(1), main: [], Ticket: [name('this', 'A')] }, [ticket('A', 0)], 'made++ changes the one field of the class.'),
    step(7, { ...made(1), main: [], Ticket: [name('this', 'A')] }, [ticket('A', 1)], 'number is set from made. The ticket keeps the 1.'),
    step(13, { ...made(1), main: [name('a', 'A')], Ticket: [name('this', 'B')] }, [ticket('A', 1), ticket('B', 0)], 'The second new makes a second ticket with its own number. made is not made again.'),
    step(6, { ...made(2), main: [name('a', 'A')], Ticket: [name('this', 'B')] }, [ticket('A', 1), ticket('B', 0)], 'The same made goes from 1 to 2.'),
    step(7, { ...made(2), main: [name('a', 'A')], Ticket: [name('this', 'B')] }, [ticket('A', 1), ticket('B', 2)], 'The second ticket gets 2.'),
    step(14, { ...made(2), main: [name('a', 'A'), name('b', 'B')] }, [ticket('A', 1), ticket('B', 2)], 'Each ticket has its own number. There is one made.', '1 2 2'),
  ], caveat),
  trace('Prepared at first use', `static class Config {
    static final String NAME = load();

    static String load() {
        System.out.println("loading");
        return "prod";
    }
}

public static void main(String[] args) {
    System.out.println("start");
    System.out.println(Config.NAME);
    System.out.println(Config.NAME);
}`, [
    step(11, { main: [] }, [], 'Config has not been used yet, so nothing of it exists.', 'start'),
    step(12, { 'Config (class)': [unset], main: [] }, [], 'Config.NAME is the first use. Java prepares the class: NAME holds null, and then its initialiser runs.', 'start'),
    step(5, { 'Config (class)': [unset], main: [], load: [] }, [], 'The initialiser calls load, which prints.', 'start\nloading'),
    step(2, { 'Config (class)': [name('NAME', 'S')], main: [] }, [object('S', [...'prod'], 2)], 'NAME leads to the String that load returned. The preparation is finished.', 'start\nloading'),
    step(12, { 'Config (class)': [name('NAME', 'S')], main: [] }, [object('S', [...'prod'], 2)], 'The program reads NAME and prints it.', 'start\nloading\nprod'),
    step(13, { 'Config (class)': [name('NAME', 'S')], main: [] }, [object('S', [...'prod'], 2)], 'The second use runs nothing again: the class is ready. load is not called a second time.', 'start\nloading\nprod\nprod'),
  ], caveat),
];
