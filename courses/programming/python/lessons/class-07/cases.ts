// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: "super() diamond",
    code: "class A:\n    def who(self):\n        return ['A']\n\nclass B(A):\n    def who(self):\n        return ['B'] + super().who()\n\nclass C(A):\n    def who(self):\n        return ['C'] + super().who()\n\nclass D(B, C):\n    def who(self):\n        return ['D'] + super().who()\n\nprint(D().who())",
    mark: ["super().who()"],
    result: "['D', 'B', 'C', 'A']",
    say: "super() in B does not jump to A. It calls the next class in D's MRO, which is C. A runs once."
  },
  {
    name: "Direct parent call",
    code: "class A:\n    def who(self):\n        return ['A']\n\nclass B(A):\n    def who(self):\n        return ['B'] + A.who(self)\n\nclass C(A):\n    def who(self):\n        return ['C'] + A.who(self)\n\nclass D(B, C):\n    def who(self):\n        return ['D'] + B.who(self) + C.who(self)\n\nprint(D().who())",
    mark: ["A.who(self)"],
    result: "['D', 'B', 'A', 'C', 'A']",
    say: "Calling A.who(self) directly skips the MRO, so A runs twice."
  },
  {
    name: "Read __mro__",
    code: "print([cls.__name__ for cls in D.__mro__])",
    result: "['D', 'B', 'C', 'A', 'object']",
    say: "Python builds __mro__ once when the class is defined: children before parents, left to right."
  },
  {
    name: "Swap bases",
    code: "class E(C, B):\n    def who(self):\n        return ['E'] + super().who()\n\nprint([cls.__name__ for cls in E.__mro__])\nprint(E().who())",
    mark: ["class E(C, B):"],
    result: "['E', 'C', 'B', 'A', 'object']\n['E', 'C', 'B', 'A']",
    say: "Putting C before B in the base list puts C before B in the MRO."
  },
  {
    name: "Inconsistent order",
    code: "class A: pass\nclass B(A): pass\nclass Bad(A, B): pass",
    result: "TypeError: Cannot create a consistent method resolution order (MRO) for bases A, B",
    say: "Bad asks for A before B, while B(A) asks for B before A. Python refuses to build the class."
  }
];
