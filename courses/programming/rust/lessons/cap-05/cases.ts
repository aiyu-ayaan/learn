// Results from a real run of src/main.rs with rustc 1.100.1. Tabs in data.log are shown as spaces.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'set apple 3',
    code: 'store.set("apple", "3")?;',
    result: `data.log:
set apple 3

index: [("apple", 0)]
live keys: 1, stale lines: 0`,
    say: 'The line is appended at byte 0. The index remembers where it starts.',
  },
  {
    name: 'set pear 5',
    code: 'store.set("pear", "5")?;',
    result: `data.log:
set apple 3
set pear 5

index: [("apple", 0), ("pear", 12)]
live keys: 2, stale lines: 0`,
    say: '"set\\tapple\\t3\\n" is 12 bytes, so the pear line starts at byte 12.',
  },
  {
    name: 'set apple 4',
    code: 'store.set("apple", "4")?;',
    result: `data.log:
set apple 3
set pear 5
set apple 4

index: [("apple", 23), ("pear", 12)]
live keys: 2, stale lines: 1`,
    say: 'Nothing is overwritten. A new line is appended, and the index now points apple at byte 23. The first apple line is stale.',
  },
  {
    name: 'get apple',
    code: 'store.get("apple")?',
    result: 'Some("4")',
    say: 'One look in the HashMap gives byte 23. One seek and one line read give the value. The rest of the file is never read.',
  },
  {
    name: 'del pear',
    code: 'store.delete("pear")?;',
    result: `data.log:
set apple 3
set pear 5
set apple 4
del pear

index: [("apple", 23)]
live keys: 1, stale lines: 3`,
    say: 'A delete is a line too, so a restart can replay it. The old pear line and the del line are both stale now.',
  },
  {
    name: 'reopen',
    code: `drop(store);
let mut store = Store::open(path)?;
store.get("apple")?`,
    result: 'Some("4"), live keys: 1',
    say: 'open reads the log from the start and replays every line into a new index. The last line for a key wins.',
  },
  {
    name: 'compact',
    code: 'store.compact()?;',
    result: `data.log:
set apple 4

index: [("apple", 0)]
live keys: 1, stale lines: 0`,
    say: 'Only live entries are written to a new file, which then replaces the log. Four lines became one.',
  },
];
