// Written by hand. Both programs were run with rustc 1.100.1.
import { gone, freed, letters, numbers, step, string, trace, value, CAVEAT } from '../../memory.ts';

const program = (line5: string, print: string) =>
  `fn main() {\n    let name = String::from("Ada");\n    let list = vec![1, 2, 3];\n    println!("{name}");\n    ${line5}\n    println!("${print}");\n}`;

const name = string('name', 'A', 3);
const list = { ...string('list', 'B', 3), type: 'Vec<i32>' };
const ada = letters('A', 'Ada');
const nums = numbers('B', [1, 2, 3]);
const start = [
  step(1, { main: [] }, [], 'main starts. It has no variables yet.'),
  step(2, { main: [name] }, [ada], 'The letters of Ada go on the heap. name owns them.'),
  step(3, { main: [name, list] }, [ada, nums], 'The three numbers go on the heap. list owns them.'),
  step(4, { main: [name, list] }, [ada, nums], 'println! prints the name.', 'Ada'),
];

const index = {
  ...trace('let n = list[3];', program('let n = list[3];', '{n}'), [
    ...start,
    step(5, { main: [name, list] }, [ada, nums],
      'list has 3 numbers, at index 0, 1 and 2. Index 3 does not exist, so the program panics here.', 'Ada'),
    step(5, { main: [gone(name), gone(list)] }, [freed(ada), freed(nums)],
      'The panic unwinds main: list is dropped, then name, and their heap memory is freed. Line 6 never runs.', 'Ada'),
  ], `${CAVEAT} The panic message goes to stderr, so it is not shown as output here.`),
  panics: true,
};

const n = value('n', 'Option<&i32>', [{ bytes: 8, text: 'None' }]);
const get = trace('let n = list.get(3);', program('let n = list.get(3);', '{n:?}'), [
  ...start,
  step(5, { main: [name, list, n] }, [ada, nums], 'get finds no number at index 3, so it gives None. Nothing panics.', 'Ada'),
  step(6, { main: [name, list, n] }, [ada, nums], 'println! prints the None.', 'Ada\nNone'),
  step(7, { main: [gone(name), gone(list), gone(n)] }, [freed(ada), freed(nums)],
    'main ends normally. Its variables are dropped and their heap memory is freed.', 'Ada\nNone'),
], `${CAVEAT} None is stored as an address of 0.`);

export const traces = [index, get];
