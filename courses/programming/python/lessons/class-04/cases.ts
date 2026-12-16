// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: '__repr__',
    code: `class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y
    def __repr__(self):
        return f"Point({self.x}, {self.y})"

print(Point(2, 3))`,
    mark: ['__repr__'],
    result: 'Point(2, 3)',
    say: 'Without __repr__, print shows a memory address. With it, you get a readable string.',
  },
  {
    name: '__eq__',
    code: `class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y
    def __eq__(self, other):
        if not isinstance(other, Point):
            return NotImplemented
        return self.x == other.x and self.y == other.y

print(Point(2, 3) == Point(2, 3))`,
    mark: ['__eq__', 'NotImplemented'],
    result: 'True',
    say: 'By default, == compares identity (is). Defining __eq__ lets Python compare values.',
  },
  {
    name: '__len__',
    code: `class Shelf:
    def __init__(self, items):
        self.items = list(items)
    def __len__(self):
        return len(self.items)

s = Shelf(["a", "b", "c"])
print(len(s), bool(Shelf([])))`,
    mark: ['__len__'],
    result: '3 False',
    say: 'len(s) calls s.__len__(). When __bool__ is missing, if s and bool(s) also use __len__.',
  },
  {
    name: '__getitem__',
    code: `class Shelf:
    def __init__(self, items):
        self.items = list(items)
    def __getitem__(self, index):
        return self.items[index]

s = Shelf(["a", "b", "c"])
print(s[1], s[1:])
print(list(s))`,
    mark: ['__getitem__'],
    result: `b ['b', 'c']
['a', 'b', 'c']`,
    say: 's[1] calls s.__getitem__(1). Slicing passes a slice object, and for-loops can iterate over it too.',
  },
];
