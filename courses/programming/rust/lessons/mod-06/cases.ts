import type { Case } from '../../../Cases.svelte';

const code = 'mod color {\n    pub fn mix() {}\n}\n\nfn color() {}\n\nmacro_rules! color {\n    () => {};\n}';

export const cases: Case[] = [
  { name: 'color::mix()', code, mark: ['mod color'], title: 'Type namespace', say: 'In front of :: there must be a module or a type. So Rust looks among modules, structs, enums, traits and crates.' },
  { name: 'color()', code, mark: ['fn color()'], title: 'Value namespace', say: 'A name that is used like a value: functions, constants, statics and variables.' },
  { name: 'color!()', code, mark: ['macro_rules! color'], title: 'Macro namespace', say: 'The ! asks for a macro. Macros have their own names.' },
];
