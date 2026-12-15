import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: "split", code: "line = 'ada,36,london'\nprint(line.split(','))\nprint('a  b   c'.split())", result: "['ada', '36', 'london']\n['a', 'b', 'c']", say: "split cuts at each separator. Without an argument it cuts at any run of white space." },
  { name: "join", code: "print('-'.join(['2026', '12', '15']))\nprint(''.join(['a', 'b']))", result: "2026-12-15\nab", say: "join is called on the glue. The items must be texts." },
  { name: "strip", code: "s = '  hi\\n'\nprint(repr(s.strip()))\nprint(repr('xxhixx'.strip('x')))\nprint(repr(s))", result: "'hi'\n'hi'\n'  hi\\n'", say: "strip removes white space at both ends, or the letters you name. The original is not changed." },
  { name: "replace", code: "s = 'banana'\nprint(s.replace('a', 'o'))\nprint(s.replace('a', 'o', 1))\nprint(s)", result: "bonono\nbonana\nbanana", say: "replace changes every match, or the first n. It returns a new text." },
  { name: "find", code: "s = 'banana'\nprint(s.find('na'))\nprint(s.find('x'))\nprint(s.find('na', 3))", result: "2\n-1\n4", say: "find gives the index of the first match, or -1." },
  { name: "in and startswith", code: "s = 'banana'\nprint('nan' in s)\nprint(s.startswith('ba'), s.endswith('na'))", result: "True\nTrue True", say: "Use in to ask whether a part is there. Use find only when you need the place." },
  { name: "index", code: "print('banana'.index('x'))", result: "ValueError: substring not found", say: "index does the same as find, but raises an error when there is no match." },
];
