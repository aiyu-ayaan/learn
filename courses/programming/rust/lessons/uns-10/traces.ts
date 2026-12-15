// Results from real runs with rustc 1.100.1 (edition 2024).
// size_of::<String>() == 24, size_of::<ManuallyDrop<String>>() == 24, size_of::<Vec<i32>>() == 24.
import { CAVEAT, freed, gone, letters, numbers, step, string, trace, value } from '../../memory.ts';

const hi = letters('A', 'hi');
const sLive = string('s', 'A', 2, 2);

const forgetTrace = trace('mem::forget (leaks)', `use std::mem;

fn main() {
    let s = String::from("hi");
    println!("{s}");
    mem::forget(s);
    println!("after forget");
}`, [
  step(4, { main: [sLive] }, [hi],
    'main allocates hi on the heap and binds s as its owner.'),
  step(5, { main: [sLive] }, [hi],
    'println! prints hi.', 'hi'),
  step(6, { main: [gone(sLive, 'moved')] }, [hi],
    'mem::forget takes ownership of s and skips String::drop. The heap allocation A stays live.', 'hi'),
  step(7, { main: [gone(sLive, 'moved')] }, [hi],
    'println! prints after forget. s can no longer be used, and A is never freed.', 'hi\nafter forget'),
  step(8, { main: [gone(sLive, 'moved')] }, [hi],
    'main ends cleanly with no unsafe code. The 2 heap bytes leaked.', 'hi\nafter forget'),
], `${CAVEAT} mem::forget is safe in Rust; leaking memory does not cause undefined behaviour.`);

const mLive = string('s', 'A', 2, 2, { type: 'ManuallyDrop<String>' });

const manuallyDropTrace = trace('ManuallyDrop::drop', `use std::mem::ManuallyDrop;

fn main() {
    let mut s = ManuallyDrop::new(String::from("hi"));
    println!("{}", &*s);
    unsafe { ManuallyDrop::drop(&mut s); }
    println!("dropped");
}`, [
  step(4, { main: [mLive] }, [hi],
    'ManuallyDrop::new wraps the String without changing its 24-byte layout. The compiler will not drop s automatically.'),
  step(5, { main: [mLive] }, [hi],
    'ManuallyDrop derefs to String, so println! prints hi.', 'hi'),
  step(6, { main: [gone(mLive)] }, [freed(hi)],
    'unsafe { ManuallyDrop::drop(&mut s) } runs String::drop right here and frees the heap letters.', 'hi'),
  step(7, { main: [gone(mLive)] }, [freed(hi)],
    'println! prints dropped. Using s again after line 6 would be undefined behaviour.', 'hi\ndropped'),
  step(8, { main: [gone(mLive)] }, [freed(hi)],
    'main ends and skips automatic drop on s, so the heap memory is not freed twice.', 'hi\ndropped'),
], `${CAVEAT} Calling ManuallyDrop::drop a second time on the same value is undefined behaviour.`);

const v2 = string('v', 'A', 2, 2, { type: 'Vec<i32>' });
const v3 = string('v', 'A', 3, 4, { type: 'Vec<i32>' });
const vRestored = string('v', 'A', 2, 4, { type: 'Vec<i32>' });
const guardLive = value('guard', "Guard<'_>", [
  { name: '0', bytes: 8, to: { local: 'v' }, via: 'mut' },
  { name: '1', bytes: 8, text: '2' },
]);
const nums2 = numbers('A', [1, 2], 2);
const nums3 = numbers('A', [1, 2, 99], 4);
const numsRestored = numbers('A', [1, 2], 4);

const guardTrace = {
  ...trace('drop guard on panic', `struct Guard<'a>(&'a mut Vec<i32>, usize);

impl Drop for Guard<'_> {
    fn drop(&mut self) {
        self.0.truncate(self.1);
        println!("restored len={}", self.0.len());
    }
}

fn main() {
    let mut v = vec![1, 2];
    let guard = Guard(&mut v, 2);
    guard.0.push(99);
    panic!("boom");
}`, [
    step(11, { main: [v2] }, [nums2],
      'main creates v with 2 elements [1, 2] on the heap.'),
    step(12, { main: [v2, guardLive] }, [nums2],
      'guard borrows &mut v and saves the original length 2.'),
    step(13, { main: [v3, guardLive] }, [nums3],
      'push(99) grows the buffer and appends 99. v now has length 3.'),
    step(14, { main: [v3, guardLive] }, [nums3],
      'panic!("boom") starts unwinding main before the normal path can finish.'),
    step(5, { main: [vRestored, guardLive] }, [numsRestored],
      'During unwind, Guard::drop runs automatically and truncates v back to length 2.'),
    step(6, { main: [vRestored, guardLive] }, [numsRestored],
      'Guard::drop prints the restored length before releasing its &mut borrow.', 'restored len=2'),
    step(15, { main: [gone(vRestored), gone(guardLive)] }, [freed(numsRestored)],
      'Unwinding finishes dropping guard and then v, freeing the heap buffer.', 'restored len=2'),
  ], `${CAVEAT} The panic message goes to stderr, so only stdout is shown here. Vec growth capacity may vary by allocator; capacity 4 is shown.`),
  panics: true,
};

export const traces = [forgetTrace, manuallyDropTrace, guardTrace];
