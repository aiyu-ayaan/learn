// Results from real runs with javac 21.0.13.1.
import { step, trace } from '../../../rust/memory.ts';
import { name } from '../../../names.ts';
import type { Allocation, Field } from '../../../../../src/lib/trace.ts';

const tag = (cls: string): Field => ({ name: 'class', bytes: 8, text: cls });
const num = (field: string, v: number): Field => ({ name: field, bytes: 4, text: String(v) });
const ticket = (id: string, cls: string, base: number, extra: Partial<Allocation> = {}): Allocation => ({
  id, state: 'live', cells: [tag(cls), num('base', base)], ...extra,
});
const caveat = 'One square is one byte. This is an illustration: the object header holds a pointer to the class metadata (drawn here as a class field) so the JVM knows the real type at run time.';

export const traces = [
  trace('ChildTicket via Ticket', `static class Ticket {
    int base = 20;
    int price() { return base; }
}
static class ChildTicket extends Ticket {
    @Override
    int price() { return base / 2; }
}
public static void main(String[] args) {
    Ticket t = new ChildTicket();
    int p = t.price();
    System.out.println(p);
}`, [
    step(10, { main: [name('t', 'T')] }, [ticket('T', 'ChildTicket', 20)], 'new ChildTicket() allocates an object whose real class is ChildTicket. The variable t has type Ticket.'),
    step(11, { main: [name('t', 'T')] }, [ticket('T', 'ChildTicket', 20)], 't.price() follows t to the object on the heap and sees its class is ChildTicket.'),
    step(7, { main: [name('t', 'T')], 'ChildTicket.price': [name('this', 'T', { copiedFrom: 't' })] }, [ticket('T', 'ChildTicket', 20)], 'The JVM dispatches to ChildTicket.price, not Ticket.price.'),
    step(11, { main: [name('t', 'T'), { id: 'p', name: 'p', type: 'int', state: 'live', fields: [{ name: 'val', bytes: 4, text: '10' }] }] }, [ticket('T', 'ChildTicket', 20)], 'ChildTicket.price returns base / 2, which is 10.'),
    step(12, { main: [name('t', 'T'), { id: 'p', name: 'p', type: 'int', state: 'live', fields: [{ name: 'val', bytes: 4, text: '10' }] }] }, [ticket('T', 'ChildTicket', 20)], 'System.out.println prints 10.', '10'),
  ], caveat),
  trace('Ticket via Ticket', `static class Ticket {
    int base = 20;
    int price() { return base; }
}
static class ChildTicket extends Ticket {
    @Override
    int price() { return base / 2; }
}
public static void main(String[] args) {
    Ticket t = new Ticket();
    int p = t.price();
    System.out.println(p);
}`, [
    step(10, { main: [name('t', 'T')] }, [ticket('T', 'Ticket', 20)], 'new Ticket() allocates an object whose real class is Ticket.'),
    step(11, { main: [name('t', 'T')] }, [ticket('T', 'Ticket', 20)], 't.price() follows t to the object on the heap and sees its class is Ticket.'),
    step(3, { main: [name('t', 'T')], 'Ticket.price': [name('this', 'T', { copiedFrom: 't' })] }, [ticket('T', 'Ticket', 20)], 'The JVM dispatches to Ticket.price.'),
    step(11, { main: [name('t', 'T'), { id: 'p', name: 'p', type: 'int', state: 'live', fields: [{ name: 'val', bytes: 4, text: '20' }] }] }, [ticket('T', 'Ticket', 20)], 'Ticket.price returns base, which is 20.'),
    step(12, { main: [name('t', 'T'), { id: 'p', name: 'p', type: 'int', state: 'live', fields: [{ name: 'val', bytes: 4, text: '20' }] }] }, [ticket('T', 'Ticket', 20)], 'System.out.println prints 20.', '20'),
  ], caveat),
];
