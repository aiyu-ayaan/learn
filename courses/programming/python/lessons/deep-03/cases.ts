// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Data descriptor',
    code: 'class DataDesc:\n    def __get__(self, obj, objtype=None):\n        return "from data descriptor"\n    def __set__(self, obj, val):\n        pass\n\nclass Box:\n    d = DataDesc()\n    def __init__(self):\n        self.__dict__["d"] = "from instance dict"\n\nprint(Box().d)',
    result: 'from data descriptor',
    say: 'Because DataDesc defines both __get__ and __set__, Python calls it before checking the instance __dict__.',
  },
  {
    name: 'Non-data descriptor',
    code: 'class NonDataDesc:\n    def __get__(self, obj, objtype=None):\n        return "from non-data descriptor"\n\nclass Box:\n    nd = NonDataDesc()\n    def __init__(self):\n        self.__dict__["nd"] = "from instance dict"\n\nprint(Box().nd)',
    result: 'from instance dict',
    say: 'A descriptor with only __get__ loses to an entry with the same name in the instance __dict__.',
  },
  {
    name: '__getattr__ fallback',
    code: 'class Box:\n    x = 10\n    def __getattr__(self, name):\n        return f"fallback for {name}"\n\nb = Box()\nprint(b.x)\nprint(b.missing)',
    result: '10\nfallback for missing',
    say: '__getattr__ runs only when normal lookup on the instance and class fails to find the attribute.',
  },
  {
    name: '__getattribute__',
    code: 'class Trace:\n    x = 10\n    def __getattribute__(self, name):\n        print(f"getattribute({name!r})")\n        return super().__getattribute__(name)\n    def __getattr__(self, name):\n        print(f"getattr({name!r})")\n        return f"default:{name}"\n\nt = Trace()\nprint("t.x ->", t.x)\nprint("t.y ->", t.y)',
    result: `getattribute('x')
t.x -> 10
getattribute('y')
getattr('y')
t.y -> default:y`,
    say: '__getattribute__ intercepts every attribute read first. When it raises AttributeError, Python falls back to __getattr__.',
  },
  {
    name: 'len(c) vs c.__len__()',
    code: 'class Custom:\n    def __len__(self):\n        return 5\n\nc = Custom()\nc.__dict__["__len__"] = lambda: 99\nprint("len(c):", len(c))\nprint("c.__len__():", c.__len__())',
    result: 'len(c): 5\nc.__len__(): 99',
    say: 'Special methods like len(c) look up __len__ directly on type(c), skipping c.__dict__.',
  },
];
