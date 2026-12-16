// Results from real runs with Python 3.14.6.
import { step, trace, int } from '../../../../programming/rust/memory.ts';
import { name, object } from '../../../../programming/names.ts';

const caveat = 'This is a simplified illustration. The width of a slot is only for reading: a piece is drawn wider than a number. A real tokenizer works on bytes and has tens of thousands of pieces. This vocabulary has three.';
const source = `vocab = ['un', 'break', 'able']
text = 'unbreakable'
ids = []
i = 0
while i < len(text):
    for n, piece in enumerate(vocab):
        if text.startswith(piece, i):
            ids.append(n)
            i += len(piece)
            break
print(ids)`;

const V = object('V', ['un', 'break', 'able'], 5);
const T = object('T', ['unbreakable'], 11);
/** An empty list still draws one unused slot, so the player has something to point at. */
const I = (...n: number[]) => (n.length ? object('I', n, 2) : { id: 'I', state: 'live' as const, cells: [{ bytes: 2 }] });
const at = (i: number, ...n: number[]) => ({ main: [name('vocab', 'V'), name('text', 'T'), name('ids', 'I'), int('i', i)] });

export const traces = [
  trace('Text to ids', source, [
    step(1, { main: [name('vocab', 'V')] }, [V], 'The vocabulary is a list of pieces. A piece has a number: its place in the list. `un` is 0, `break` is 1, `able` is 2.'),
    step(2, { main: [name('vocab', 'V'), name('text', 'T')] }, [V, T], 'The text is one string, with no breaks between pieces.'),
    step(4, at(0), [V, T, I()], 'ids starts empty and i starts at 0. i is how far into the text we are.'),
    step(9, at(2, 0), [V, T, I(0)], 'At i = 0 the text starts with `un`. That is piece 0, so 0 goes into ids and i moves 2 letters on.'),
    step(9, at(7, 0, 1), [V, T, I(0, 1)], 'At i = 2 the text starts with `break`. That is piece 1. i moves 5 letters on.'),
    step(9, at(11, 0, 1, 2), [V, T, I(0, 1, 2)], 'At i = 7 the text starts with `able`. That is piece 2. i is now 11, the length of the text, so the loop ends.'),
    step(11, at(11, 0, 1, 2), [V, T, I(0, 1, 2)], 'The model never gets the letters. It gets this list of numbers.', '[0, 1, 2]'),
  ], caveat),
];
