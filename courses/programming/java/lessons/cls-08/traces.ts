import { step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';
import type { Allocation, Local } from '../../../../../src/lib/trace.ts';

const nothing = (n: string): Local => ({ id: n, name: n, type: '', state: 'live', fields: [{ name: 'ref', bytes: 8, text: 'null' }] });
const box = (extra: Partial<Allocation> = {}): Allocation => ({ id: 'B', state: 'live', cells: [{ name: 'size', bytes: 4, text: '2' }], ...extra });
const lid: Allocation = { id: 'D', state: 'live', cells: [{ name: 'this$0', bytes: 8, to: { alloc: 'B' }, via: 'shared' }] };
const tag = (text?: string): Allocation => ({
  id: 'G', state: 'live', cells: [text ? { name: 'text', bytes: 8, to: { alloc: 'S' }, via: 'shared' } : { name: 'text', bytes: 8, text: 'null' }],
});
const caveat = 'One square is one byte. This is an illustration: the header of an object is not drawn, and a reference may take 4 bytes in the JVM. The name this$0 is what javac gives the hidden field on this computer.';

export const traces = [
  trace('Inner class', `static class Box {
    int size = 2;

    class Lid {
        int area() {
            return size * size;
        }
    }

    Lid lid() {
        return new Lid();
    }
}

public static void main(String[] args) {
    Box box = new Box();
    Box.Lid lid = box.lid();
    box = null;
    System.out.println(lid.area());
}`, [
    step(16, { main: [name('box', 'B')] }, [box()], 'box leads to a Box with size 2.'),
    step(11, { main: [name('box', 'B')], lid: [name('this', 'B', { copiedFrom: 'box' })] }, [box(), lid], 'new Lid() makes a Lid. The compiler gives it a hidden field that leads to the Box that made it: this.'),
    step(17, { main: [name('box', 'B'), name('lid', 'D')] }, [box(), lid], 'lid leads to the Lid. The Lid leads to the Box.'),
    step(18, { main: [nothing('box'), name('lid', 'D')] }, [box(), lid], 'box is null, but the Box is still reachable through the Lid, so it stays in memory.'),
    step(6, { main: [nothing('box'), name('lid', 'D')], area: [name('this', 'D', { copiedFrom: 'lid' })] }, [box(), lid], 'size means this$0.size: the field is read through the hidden reference.'),
    step(19, { main: [nothing('box'), name('lid', 'D')] }, [box(), lid], '2 * 2. The Lid could read size because it never lost its Box.', '4'),
  ], caveat),
  trace('Static nested class', `static class Box {
    int size = 2;

    static class Tag {
        String text = "a";
    }
}

public static void main(String[] args) {
    Box.Tag tag = new Box.Tag();
    System.out.println(tag.text);
}`, [
    step(10, { main: [] }, [tag(), object('S', ['a'], 2)], 'new Box.Tag() makes a Tag. No Box exists, and the Tag has no field that leads to one.'),
    step(5, { main: [] }, [tag('S'), object('S', ['a'], 2)], 'The initialiser sets its one field.'),
    step(10, { main: [name('tag', 'G')] }, [tag('S'), object('S', ['a'], 2)], 'tag leads to the Tag. Box is only a place for the name.'),
    step(11, { main: [name('tag', 'G')] }, [tag('S'), object('S', ['a'], 2)], 'The program reads the field of the Tag.', 'a'),
  ], caveat),
];
