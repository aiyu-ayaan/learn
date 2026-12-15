// Results from real runs with rustc 1.100.1 (edition 2024).
// size_of::<String>() == 24, size_of::<MaybeUninit<String>>() == 24.
import { CAVEAT, freed, gone, letters, step, string, trace, value } from '../../memory.ts';

const hi = letters('A', 'hi');
const ok = letters('A', 'ok');

const slotUninit = value('slot', 'MaybeUninit<String>', [{ bytes: 8 }, { bytes: 8 }, { bytes: 8 }]);
const slotInit = string('slot', 'A', 2, 2, { type: 'MaybeUninit<String>' });
const sFromSlot = string('s', 'A', 2, 2, { copiedFrom: 'slot' });
const sLive = string('s', 'A', 2, 2);

const assumeInit = trace('assume_init', `use std::mem::MaybeUninit;

fn main() {
    let mut slot: MaybeUninit<String> = MaybeUninit::uninit();
    slot.write(String::from("hi"));
    let s = unsafe { slot.assume_init() };
    println!("{s}");
}`, [
  step(4, { main: [slotUninit] }, [],
    'MaybeUninit::uninit reserves 24 stack bytes for a String without writing anything into them.'),
  step(5, { main: [slotInit] }, [hi],
    'slot.write allocates hi on the heap and stores the pointer, length and capacity in slot.'),
  step(6, { main: [gone(slotInit, 'moved'), sFromSlot] }, [hi],
    'assume_init moves the 24 initialised bytes out of slot into a real String named s.'),
  step(7, { main: [gone(slotInit, 'moved'), sLive] }, [hi],
    'println! reads through s and prints the letters.', 'hi'),
  step(8, { main: [gone(slotInit, 'moved'), gone(sLive)] }, [freed(hi)],
    's is a normal String, so main drops it at the closing brace and frees the heap letters.', 'hi'),
], `${CAVEAT} MaybeUninit<String> is also 24 bytes: it carries no extra flag to track initialisation.`);

const withoutDrop = trace('without drop (leaks)', `use std::mem::MaybeUninit;

fn main() {
    let mut slot: MaybeUninit<String> = MaybeUninit::uninit();
    slot.write(String::from("hi"));
    println!("written");
}`, [
  step(4, { main: [slotUninit] }, [],
    'slot reserves 24 uninitialised stack bytes.'),
  step(5, { main: [slotInit] }, [hi],
    'slot.write allocates hi on the heap and writes the String header into slot.'),
  step(6, { main: [slotInit] }, [hi],
    'println! prints written. slot was never turned into a String or dropped manually.', 'written'),
  step(7, { main: [gone(slotInit)] }, [hi],
    'slot leaves scope without running String::drop. The heap allocation A stays allocated and leaks.', 'written'),
], `${CAVEAT} Running this program under nightly Miri reports: memory leaked: alloc (size: 2, align: 1).`);

const ready = value('ready', 'bool', [{ bytes: 1, text: 'true' }]);
const msgUninit = value('msg', 'String', [{ bytes: 8 }, { bytes: 8 }, { bytes: 8 }]);
const msgLive = string('msg', 'A', 2, 2);
const flagFalse = value('drop_flag', 'bool (hidden)', [{ bytes: 1, text: 'false' }]);
const flagTrue = value('drop_flag', 'bool (hidden)', [{ bytes: 1, text: 'true' }]);

const dropFlag = trace('drop flag', `fn main() {
    let ready = true;
    let msg: String;
    if ready {
        msg = String::from("ok");
        println!("{msg}");
    }
    println!("done");
}`, [
  step(2, { main: [ready] }, [],
    'ready is true on the stack.'),
  step(3, { main: [ready, msgUninit, flagFalse] }, [],
    'msg reserves 24 uninitialised bytes. Because msg is conditionally initialised, the compiler tracks it with a hidden drop flag set to false.'),
  step(5, { main: [ready, msgLive, flagTrue] }, [ok],
    'Inside the if branch, msg gets the heap string ok and the drop flag flips to true.'),
  step(6, { main: [ready, msgLive, flagTrue] }, [ok],
    'println! prints ok.', 'ok'),
  step(8, { main: [ready, msgLive, flagTrue] }, [ok],
    'println! prints done. msg is still alive until main ends.', 'ok\ndone'),
  step(9, { main: [gone(ready), gone(msgLive), gone(flagTrue)] }, [freed(ok)],
    'At the end of main, the compiler checks the drop flag. Because it is true, msg is dropped and ok is freed.', 'ok\ndone'),
], `${CAVEAT} The compiler keeps drop flags on the stack (not inside the type) and optimises them away when a branch is known at compile time.`);

export const traces = [assumeInit, withoutDrop, dropFlag];
