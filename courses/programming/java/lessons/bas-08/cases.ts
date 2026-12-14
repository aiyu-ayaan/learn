import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: 'Arrow, with a value', code: 'int day = 6;\nString s = switch (day) {\n    case 6, 7 -> "free";\n    default -> "work";\n};\nSystem.out.println(s);', mark: ['String s = switch', '->'], result: 'free', say: 'The whole switch has a value. Every possible number must be covered, so default is needed.' },
  { name: 'Arrow, with steps', code: 'int day = 1;\nString s = switch (day) {\n    case 6, 7 -> "free";\n    default -> {\n        int left = 6 - day;\n        yield left + " to go";\n    }\n};\nSystem.out.println(s);', mark: ['yield left'], result: '5 to go', say: 'A case with several lines needs braces. yield gives the value of the case, as return does in a method.' },
  { name: 'Arrow, no value', code: 'int day = 6;\nswitch (day) {\n    case 6, 7 -> System.out.println("free");\n    default -> System.out.println("work");\n}', mark: ['->'], result: 'free', say: 'The switch is used as a statement. With arrows, only one case runs, and no break is needed.' },
  { name: 'Old form', code: 'int day = 1;\nswitch (day) {\n    case 1: System.out.print("one ");\n    case 2: System.out.println("two");\n}', mark: ['case 1:', 'case 2:'], result: 'one two', say: 'With a colon, Java goes on into the next case, unless you write break. This is the reason for the new form.' },
];
