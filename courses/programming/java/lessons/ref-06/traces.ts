import { step, trace } from '../../../rust/memory.ts';
import { name, object } from '../../../names.ts';

const S = (id: string, ...c: string[]) => object(id, c, 2);
const caveat = 'One square is one byte. This is an illustration: the header of an object is not drawn, a letter takes 2 bytes here, and the real String keeps its letters in a separate byte array.';

export const traces = [
  trace('String', `String a = "hi";
String b = a;
b = b + "!";
System.out.println(a + " " + b);`, [
    step(1, { main: [name('a', 'S')] }, [S('S', 'h', 'i')], 'a leads to a String with the letters h and i.'),
    step(2, { main: [name('a', 'S'), name('b', 'S', { copiedFrom: 'a' })] }, [S('S', 'h', 'i')], 'The reference is copied. There is one String.'),
    step(3, { main: [name('a', 'S'), name('b', 'T')] }, [S('S', 'h', 'i'), S('T', 'h', 'i', '!')], 'The + makes a new String. b is set to lead to it. The first String is unchanged.'),
    step(4, { main: [name('a', 'S'), name('b', 'T')] }, [S('S', 'h', 'i'), S('T', 'h', 'i', '!')], 'a still leads to the old String.', 'hi hi!'),
  ], caveat),
  trace('StringBuilder', `StringBuilder a = new StringBuilder("hi");
StringBuilder b = a;
b.append("!");
System.out.println(a + " " + b);`, [
    step(1, { main: [name('a', 'S')] }, [S('S', 'h', 'i')], 'a leads to a StringBuilder with the letters h and i.'),
    step(2, { main: [name('a', 'S'), name('b', 'S', { copiedFrom: 'a' })] }, [S('S', 'h', 'i')], 'The reference is copied. There is one object.'),
    step(3, { main: [name('a', 'S'), name('b', 'S')] }, [S('S', 'h', 'i', '!')], 'append changes the object itself. No new object is made.'),
    step(4, { main: [name('a', 'S'), name('b', 'S')] }, [S('S', 'h', 'i', '!')], 'Both variables lead to the changed object.', 'hi! hi!'),
  ], caveat),
];
