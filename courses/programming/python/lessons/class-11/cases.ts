// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: "Normal __dict__",
    code: "import sys\n\nclass PointDict:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\np = PointDict(1, 2)\nprint('PointDict:', sys.getsizeof(p), '+ dict:', sys.getsizeof(p.__dict__))\nprint('has __dict__:', hasattr(p, '__dict__'))",
    result: "PointDict: 48 + dict: 296\nhas __dict__: True",
    say: "Every normal instance allocates a 296-byte __dict__ on top of the 48-byte object header."
  },
  {
    name: "With __slots__",
    code: "import sys\n\nclass PointSlots:\n    __slots__ = ('x', 'y')\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\np = PointSlots(1, 2)\nprint('PointSlots:', sys.getsizeof(p))\nprint('has __dict__:', hasattr(p, '__dict__'))",
    mark: ["__slots__ = ('x', 'y')"],
    result: "PointSlots: 48\nhas __dict__: False",
    say: "No __dict__ is created. The two attribute references sit directly in fixed slots inside the 48-byte object."
  },
  {
    name: "New attribute fails",
    code: "p = PointSlots(1, 2)\np.z = 3",
    result: "AttributeError: 'PointSlots' object has no attribute 'z' and no __dict__ for setting new attributes",
    say: "Because there is no __dict__, Python rejects any attribute name not listed in __slots__."
  },
  {
    name: "Subclass without __slots__",
    code: "class Point3D(PointSlots):\n    pass\n\np3 = Point3D(1, 2)\np3.z = 3\nprint(p3.x, p3.y, p3.z, p3.__dict__)",
    result: "1 2 3 {'z': 3}",
    say: "A subclass that omits __slots__ gets a __dict__ again. Only z goes into __dict__; x and y stay in the parent slots."
  },
  {
    name: "dataclass(slots=True)",
    code: "import sys\nfrom dataclasses import dataclass\n\n@dataclass(slots=True)\nclass FastPoint:\n    x: int\n    y: int\n\nfp = FastPoint(1, 2)\nprint(fp, sys.getsizeof(fp), hasattr(fp, '__dict__'))",
    mark: ["slots=True"],
    result: "FastPoint(x=1, y=2) 48 False",
    say: "In Python 3.10+, @dataclass(slots=True) generates __slots__ from the fields automatically."
  }
];
