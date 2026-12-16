// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Bound method',
    code: `u = User("Ada")
f = u.greet
print(f())
print(f.__self__ is u)
print(f.__func__ is User.greet)`,
    mark: ['u.greet', 'f()'],
    result: `Hi, Ada
True
True`,
    say: 'u.greet bundles the function User.greet with the instance u. Calling f() passes u as self.',
  },
  {
    name: 'Call via class',
    code: `u = User("Ada")
print(User.greet(u))`,
    mark: ['User.greet(u)'],
    result: 'Hi, Ada',
    say: 'On the class itself, User.greet is a plain function. You pass the instance u yourself.',
  },
  {
    name: '@classmethod',
    code: `@classmethod
def guest(cls):
    return cls("Guest")

print(User.guest().name)`,
    mark: ['@classmethod', 'cls'],
    result: 'Guest',
    say: 'A classmethod binds the class as cls, whether you call it on User or on an instance.',
  },
  {
    name: '@staticmethod',
    code: `@staticmethod
def clean(text):
    return text.strip()

print(User.clean("  Ada  "))
print(u.clean("  Ada  "))`,
    mark: ['@staticmethod'],
    result: `Ada
Ada`,
    say: 'A staticmethod binds nothing. It is a regular function stored in the class namespace.',
  },
];
