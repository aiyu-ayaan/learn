import { step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';
import type { Allocation, Field } from '../../../../../src/lib/trace.ts';

const num = (field: string, text: string | number): Field => ({ name: field, bytes: 4, text: String(text) });
const link = (field: string, alloc?: string): Field =>
  alloc ? { name: field, bytes: 8, to: { alloc }, via: 'shared' } : { name: field, bytes: 8, text: 'null' };
/** A Light: its level and its name. */
const light = (id: string, level: number, to?: string, extra: Partial<Allocation> = {}): Allocation => ({
  id, state: 'live', cells: [num('level', level), link('name', to)], ...extra,
});
const text = (id: string, word: string) => object(id, [...word], 2);
const caveat = 'One square is one byte. This is an illustration: the header of an object is not drawn, a letter takes 2 bytes here, and a reference may take 4 bytes in the JVM.';
const L = name('a', 'L');

export const traces = [
  trace('Order of initialisation', `static class Light {
    int level = 3;
    String name;

    Light(String name) {
        this.name = name;
        level = level * 2;
    }
}

public static void main(String[] args) {
    Light a = new Light("hall");
    System.out.println(a.level);
}`, [
    step(12, { main: [] }, [light('L', 0), text('S', 'hall')], 'new makes the object. Every field starts with the default of its type: 0 and null.'),
    step(5, { main: [], Light: [name('this', 'L'), name('name', 'S')] }, [light('L', 0), text('S', 'hall')], 'The constructor starts. this leads to the new object, and name is a copy of the argument.'),
    step(2, { main: [], Light: [name('this', 'L'), name('name', 'S')] }, [light('L', 3), text('S', 'hall')], 'Before the body runs, the initialiser of level is done.'),
    step(6, { main: [], Light: [name('this', 'L'), name('name', 'S')] }, [light('L', 3, 'S'), text('S', 'hall')], 'this.name is the field. name is the parameter. The field now leads to the String.'),
    step(7, { main: [], Light: [name('this', 'L'), name('name', 'S')] }, [light('L', 6, 'S'), text('S', 'hall')], 'level means this.level here: 3 * 2.'),
    step(12, { main: [L] }, [light('L', 6, 'S'), text('S', 'hall')], 'The constructor ends and its frame is gone. a leads to the finished object.'),
    step(13, { main: [L] }, [light('L', 6, 'S'), text('S', 'hall')], 'The program reads the field level.', '6'),
  ], caveat),
  trace('this tells objects apart', `static class Light {
    int level = 3;
    String name;

    Light(String name) {
        this.name = name;
        level = level * 2;
    }

    void dim() {
        level = level - 1;
    }
}

public static void main(String[] args) {
    Light a = new Light("hall");
    Light b = new Light("desk");
    a.dim();
    System.out.println(a.level + " " + b.level);
}`, [
    step(16, { main: [L] }, [light('L', 6, 'S'), text('S', 'hall')], 'The constructor ran as in the first trace. a leads to an object with level 6.'),
    step(17, { main: [L, name('b', 'M')] }, [light('L', 6, 'S'), light('M', 6, 'T'), text('S', 'hall'), text('T', 'desk')], 'A second call of new makes a second object, with its own level and name.'),
    step(10, { main: [L, name('b', 'M')], dim: [name('this', 'L', { copiedFrom: 'a' })] }, [light('L', 6, 'S'), light('M', 6, 'T'), text('S', 'hall'), text('T', 'desk')], 'In a.dim(), this is a copy of the reference in a. The method will work on that object.'),
    step(11, { main: [L, name('b', 'M')], dim: [name('this', 'L')] }, [light('L', 5, 'S'), light('M', 6, 'T'), text('S', 'hall'), text('T', 'desk')], 'level means this.level: the level of the object that a leads to. b is not touched.'),
    step(19, { main: [L, name('b', 'M')] }, [light('L', 5, 'S'), light('M', 6, 'T'), text('S', 'hall'), text('T', 'desk')], 'dim ended. One object changed, the other did not.', '5 6'),
  ], caveat),
  trace('The parameter hides the field', `static class Light {
    String name;

    Light(String name) {
        name = name;
    }
}

public static void main(String[] args) {
    Light a = new Light("hall");
    System.out.println(a.name);
}`, [
    step(10, { main: [] }, [{ id: 'L', state: 'live', cells: [link('name')] }, text('S', 'hall')], 'new makes the object. The field name holds null.'),
    step(4, { main: [], Light: [name('this', 'L'), name('name', 'S')] }, [{ id: 'L', state: 'live', cells: [link('name')] }, text('S', 'hall')], 'Inside the constructor, the word name means the parameter.'),
    step(5, { main: [], Light: [name('this', 'L'), name('name', 'S')] }, [{ id: 'L', state: 'live', cells: [link('name')] }, text('S', 'hall')], 'name = name copies the parameter into the parameter. The field is not touched.'),
    step(11, { main: [name('a', 'L')] }, [{ id: 'L', state: 'live', cells: [link('name')] }, text('S', 'hall')], 'The field still holds null. Nothing warned you.', 'null'),
  ], caveat),
];
