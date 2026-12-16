// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Default class',
    code: `class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

d = {Point(1, 2): "home"}
print(Point(1, 2) in d)`,
    mark: ['Point(1, 2)'],
    result: 'False',
    say: 'Without __eq__, Point hashes by identity. Two separate Point(1, 2) objects are treated as different keys.',
  },
  {
    name: '__eq__ only',
    code: `class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y
    def __eq__(self, other):
        return isinstance(other, Point) and (self.x, self.y) == (other.x, other.y)

print("Point.__hash__ is", Point.__hash__)`,
    mark: ['__eq__', 'Point.__hash__'],
    result: 'Point.__hash__ is None',
    say: 'Defining __eq__ without __hash__ tells Python to set __hash__ = None. Instances are now unhashable.',
  },
  {
    name: '__eq__ and __hash__',
    code: `class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y
    def __eq__(self, other):
        return isinstance(other, Point) and (self.x, self.y) == (other.x, other.y)
    def __hash__(self):
        return hash((self.x, self.y))

d = {Point(1, 2): "home"}
print(d[Point(1, 2)])`,
    mark: ['__hash__', 'hash((self.x, self.y))'],
    result: 'home',
    say: 'Equal points now produce the same hash, so a new Point(1, 2) finds the existing entry in the dict.',
  },
  {
    name: 'Mutating a key',
    code: `p = Point(1, 2)
s = {p}
p.x = 9
print(p in s, Point(9, 2) in s, Point(1, 2) in s)`,
    mark: ['p.x = 9'],
    result: 'False False False',
    say: 'The set stored p in the slot for hash((1, 2)). After p.x = 9, p hashes to a different slot, so none of the lookups find it.',
  },
];
