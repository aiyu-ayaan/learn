// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: "search vs match",
    code: "import re\nprint(re.search(r'\\d+', 'id=42').group())\nprint(re.match(r'\\d+', 'id=42'))",
    result: "42\nNone",
    say: "re.search looks anywhere in the string; re.match checks only the very start.",
  },
  {
    name: "Greedy vs lazy",
    code: "import re\ns = '<b>one</b> and <b>two</b>'\nprint(re.findall(r'<b>.*</b>', s))\nprint(re.findall(r'<b>.*?</b>', s))",
    result: "['<b>one</b> and <b>two</b>']\n['<b>one</b>', '<b>two</b>']",
    say: ".* is greedy and stretches to the last </b>; .*? is lazy and stops at the first </b>.",
  },
  {
    name: "Capture groups",
    code: "import re\nm = re.search(r'(\\d{4})-(\\d{2})-(\\d{2})', 'date: 2026-06-15')\nprint(m.groups())\nprint(m.group(1))",
    result: "('2026', '06', '15')\n2026",
    say: "Parentheses capture parts of a match. group(0) is the whole match; group(1) is the first (...).",
  },
  {
    name: "Named groups",
    code: "import re\nm = re.search(r'(?P<year>\\d{4})-(?P<month>\\d{2})', '2026-06-15')\nprint(m.groupdict())",
    result: "{'year': '2026', 'month': '06'}",
    say: "(?P<name>...) names a group so you can read matches by name with groupdict().",
  },
  {
    name: "findall with groups",
    code: "import re\nprint(re.findall(r'\\d+-\\d+', 'a 1-2 b 3-4'))\nprint(re.findall(r'(\\d+)-(\\d+)', 'a 1-2 b 3-4'))",
    result: "['1-2', '3-4']\n[('1', '2'), ('3', '4')]",
    say: "Without groups, findall returns full matches; with groups, it returns only the captured groups.",
  },
  {
    name: "sub and compile",
    code: "import re\nprint(re.sub(r'\\s+', ' ', 'hello   world\\t!'))\npat = re.compile(r'error:\\s*(\\w+)', re.IGNORECASE)\nprint(pat.findall('ERROR: timeout; Error: closed'))",
    result: "hello world !\n['timeout', 'closed']",
    say: "re.sub replaces every match; re.compile saves a pattern and flags to reuse.",
  },
];
