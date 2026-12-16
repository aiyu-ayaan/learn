// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: "JSON round-trip",
    code: "import json\ntext = json.dumps({'name': 'Ada', 'scores': [10, 9], 'active': True, 'note': None})\nprint(text)\nprint(json.loads(text))",
    result: "{\"name\": \"Ada\", \"scores\": [10, 9], \"active\": true, \"note\": null}\n{'name': 'Ada', 'scores': [10, 9], 'active': True, 'note': None}",
    say: "JSON turns True into true, None into null, and Python single quotes into double quotes.",
  },
  {
    name: "Pretty JSON and UTF-8",
    code: "import json\nprint(json.dumps({'city': 'Zürich', 'n': 3}, indent=2, ensure_ascii=False))",
    result: "{\n  \"city\": \"Zürich\",\n  \"n\": 3\n}",
    say: "indent=2 formats across lines, and ensure_ascii=False keeps non-ASCII letters readable.",
  },
  {
    name: "What JSON changes",
    code: "import json\ntext = json.dumps({1: ('a', 'b'), 'ok': True})\nprint(text)\nback = json.loads(text)\nprint(back)\nprint(type(next(iter(back))))",
    result: "{\"1\": [\"a\", \"b\"], \"ok\": true}\n{'1': ['a', 'b'], 'ok': True}\n<class 'str'>",
    say: "JSON object keys are always strings and JSON has only arrays, so int 1 becomes '1' and the tuple becomes a list.",
  },
  {
    name: "csv.DictReader",
    code: "import csv, io\nf = io.StringIO('item,qty\\napple,3\\npear,12\\n')\nrows = list(csv.DictReader(f))\nprint(rows)\nprint(type(rows[0]['qty']))",
    result: "[{'item': 'apple', 'qty': '3'}, {'item': 'pear', 'qty': '12'}]\n<class 'str'>",
    say: "Every field read from CSV is a str. Convert numbers with int() or float() yourself.",
  },
  {
    name: "csv.writer quoting",
    code: "import csv, io\nbuf = io.StringIO()\nw = csv.writer(buf, lineterminator='\\n')\nw.writerow(['item', 'qty'])\nw.writerow(['tea, green', 2])\nprint(repr(buf.getvalue()))",
    result: "'item,qty\\n\"tea, green\",2\\n'",
    say: "csv.writer automatically wraps 'tea, green' in quotes because it contains a comma.",
  },
];
