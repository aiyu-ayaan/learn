// Results from real runs with Python 3.14.6 and mypy 1.20.2.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: "Unchecked None",
    code: "users: dict[int, str] = {1: \"Ada\"}\nname = users.get(1)\nprint(name.upper())",
    result: "main.py:3: error: Item \"None\" of \"str | None\" has no attribute \"upper\"  [union-attr]\nFound 1 error in 1 file (checked 1 source file)",
    say: "dict.get returns str | None. Even when key 1 is in the dict, mypy sees None as possible and blocks .upper()."
  },
  {
    name: "Early return",
    code: "def format_name(users: dict[int, str], uid: int) -> str:\n    name = users.get(uid)\n    if name is None:\n        return \"GUEST\"\n    return name.upper()",
    result: "Success: no issues found in 1 source file",
    say: "Returning inside if name is None proves to mypy that any line after the if only runs when name is a str."
  },
  {
    name: "if / else",
    code: "users: dict[int, str] = {1: \"Ada\"}\nname = users.get(2)\nif name is not None:\n    print(name.upper())\nelse:\n    print(\"missing\")",
    result: "Success: no issues found in 1 source file",
    say: "Inside if name is not None, mypy narrows name from str | None to str."
  },
  {
    name: "isinstance",
    code: "def double(value: int | str) -> int | str:\n    if isinstance(value, int):\n        return value * 2\n    return value + \"!\"",
    result: "Success: no issues found in 1 source file",
    say: "isinstance(value, int) narrows value to int in the if block, and to str in the rest of the function."
  },
  {
    name: "Wrong branch",
    code: "def format_name(users: dict[int, str], uid: int) -> str:\n    name = users.get(uid)\n    if name is None:\n        return name.upper()\n    return name",
    result: "main.py:4: error: \"None\" has no attribute \"upper\"  [attr-defined]\nFound 1 error in 1 file (checked 1 source file)",
    say: "Inside if name is None, mypy narrows name to None, so calling .upper() there fails immediately."
  },
];
