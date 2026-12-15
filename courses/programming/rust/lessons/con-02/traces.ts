// Results from real runs with rustc 1.100.1 (edition 2024).
// size_of::<String>() == 24, size_of::<&String>() == 8, size_of::<JoinHandle<()>>() == 24.
import { CAVEAT, freed, gone, letters, step, string, trace, value } from '../../memory.ts';

const ada = letters('A', 'Ada');
const nameMain = string('name', 'A', 3);
const nameWorker = string('worker_name', 'A', 3, 3, { name: 'name' });
const nameMovedIn = string('worker_name', 'A', 3, 3, { name: 'name', copiedFrom: 'name' });
const handle = value('handle', 'JoinHandle<()>', [{ name: 'thread', bytes: 8, text: 'worker' }]);

const moveTrace = trace('move into spawn', `use std::thread;

fn main() {
    let name = String::from("Ada");
    let handle = thread::spawn(move || {
        println!("hi {name}");
    });
    handle.join().unwrap();
}`, [
  step(4, { main: [nameMain] }, [ada], 'main creates name on its stack, owning the three bytes Ada on the heap.'),
  step(5, { main: [gone(nameMain, 'moved'), handle], worker: [nameMovedIn] }, [ada],
    'move copies the 24-byte String header into the spawned thread. The letters on the heap stay put, and main can no longer use name.'),
  step(6, { main: [gone(nameMain, 'moved'), handle], worker: [nameWorker] }, [ada],
    'The worker thread follows its own pointer to the heap and prints the greeting.', 'hi Ada'),
  step(7, { main: [gone(nameMain, 'moved'), handle], worker: [gone(nameWorker)] }, [freed(ada)],
    'The worker finishes and drops name, freeing Ada on the heap.', 'hi Ada'),
  step(8, { main: [gone(nameMain, 'moved'), gone(handle)] }, [freed(ada)],
    'handle.join() consumes handle and returns once the worker has finished.', 'hi Ada'),
], `${CAVEAT} JoinHandle<()> is 24 bytes in rustc 1.100.1; it is drawn as one word here. Each thread has its own stack.`);

const borrowed = value('worker_ref', '&name', [{ name: 'ptr', bytes: 8, to: { local: 'name' }, via: 'shared' }], { type: '&String' });

const scopeTrace = trace('thread::scope', `use std::thread;

fn main() {
    let name = String::from("Ada");
    thread::scope(|s| {
        s.spawn(|| {
            println!("hi {name}");
        });
    });
    println!("still {name}");
}`, [
  step(4, { main: [nameMain] }, [ada], 'main creates name and owns the heap letters Ada.'),
  step(6, { main: [nameMain], worker: [borrowed] }, [ada],
    'Inside thread::scope, the worker borrows &name from main without moving it. The scope promises to join the worker before returning.'),
  step(7, { main: [nameMain], worker: [borrowed] }, [ada],
    'The worker follows the shared reference to read name and prints.', 'hi Ada'),
  step(9, { main: [nameMain], worker: [gone(borrowed)] }, [ada],
    'Before thread::scope returns, the worker finishes and drops its reference. main still owns name.', 'hi Ada'),
  step(10, { main: [nameMain] }, [ada],
    'Because name was only borrowed and the worker is done, main can still print it.', 'hi Ada\nstill Ada'),
  step(11, { main: [gone(nameMain)] }, [freed(ada)],
    'main ends and drops name, freeing the heap letters.', 'hi Ada\nstill Ada'),
], `${CAVEAT} Each thread has its own stack, and thread::scope blocks until every scoped worker exits.`);

export const traces = [moveTrace, scopeTrace];
