// Output printed by a real run with rustc 1.100.1, with the three files in the folder of the program.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: 'good.txt', code: 'read_to_string("good.txt")  Ok("8080\\n")\ntrim().parse()              Ok(8080)', title: 'Ok(8080)', result: 'good.txt: port 8080', say: 'Both steps work. No error is made, so nothing is wrapped.' },
  { name: 'bad.txt', code: 'read_to_string("bad.txt")   Ok("80x\\n")\ntrim().parse()              Err(ParseIntError)\n  ? calls From::from        Err(ConfigError::Port(ParseIntError))', mark: ['ConfigError::Port'], title: 'ConfigError::Port', result: 'bad.txt: the port is not a number\n  caused by: invalid digit found in string', say: 'The parse fails. On the way out, ? turns the ParseIntError into a ConfigError::Port that holds it. source() gives the inner error back.' },
  { name: 'none.txt', code: 'read_to_string("none.txt")  Err(io::Error)\n  ? calls From::from        Err(ConfigError::Read(io::Error))', mark: ['ConfigError::Read'], title: 'ConfigError::Read', result: 'none.txt: cannot read the config file\n  caused by: No such file or directory (os error 2)', say: 'The file is missing. ? turns the io::Error into a ConfigError::Read, and the parse never runs.' },
];
