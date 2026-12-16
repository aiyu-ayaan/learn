// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Positional and default',
    code: 'def greet(name, greeting="Hello"):\n    return f"{greeting}, {name}"\n\nprint(greet("Ada"))',
    result: 'Hello, Ada',
    say: 'name takes the first positional argument. greeting is omitted, so Python uses its default "Hello".',
  },
  {
    name: 'Keyword arguments',
    code: 'def greet(name, greeting="Hello"):\n    return f"{greeting}, {name}"\n\nprint(greet(greeting="Hi", name="Ada"))',
    result: 'Hi, Ada',
    say: 'Keyword arguments match parameters by name, so their order at the call site does not matter.',
  },
  {
    name: '*args',
    code: 'def total(*args):\n    return sum(args)\n\nprint(total(2, 5, 3))',
    result: '10',
    say: '*args collects any extra positional arguments into a tuple named args.',
  },
  {
    name: '**kwargs',
    code: 'def show_opts(**kwargs):\n    return kwargs\n\nprint(show_opts(host="localhost", port=5432))',
    result: "{'host': 'localhost', 'port': 5432}",
    say: '**kwargs collects any extra keyword arguments into a dict named kwargs.',
  },
  {
    name: 'Unpacking * and **',
    code: 'def connect(host, port=5432, ssl=True):\n    return f"{host}:{port} ssl={ssl}"\n\npair = ["db.local", 5433]\nopts = {"ssl": False}\nprint(connect(*pair, **opts))',
    result: 'db.local:5433 ssl=False',
    say: 'In a call, * unpacks a sequence into positional arguments and ** unpacks a dict into keyword arguments.',
  },
  {
    name: '/ and * markers',
    code: 'def clamp(x, /, low=0, *, high=10):\n    return max(low, min(x, high))\n\nprint(clamp(15, 2, high=8))',
    result: '8',
    say: 'Parameters before / are positional-only (x). Parameters after * are keyword-only (high). low between them accepts either.',
  },
];
