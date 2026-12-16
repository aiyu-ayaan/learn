// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'sorted keys',
    code: 'var scores = new TreeMap<String, Integer>();\nscores.put("zoe", 90);\nscores.put("ada", 95);\nscores.put("bob", 80);\nSystem.out.println("sorted: " + scores);',
    mark: ['new TreeMap<String, Integer>()'],
    title: 'Keys stay in sorted order',
    result: 'sorted: {ada=95, bob=80, zoe=90}',
    say: 'TreeMap stores entries in a balanced binary search tree (red-black tree). Iterating or printing visits keys from smallest to largest.',
  },
  {
    name: 'nearest keys',
    code: 'System.out.println("first=" + scores.firstKey() + " last=" + scores.lastKey());\nSystem.out.println("floor(amy)=" + scores.floorKey("amy") + " ceiling(amy)=" + scores.ceilingKey("amy"));',
    mark: ['floorKey("amy")', 'ceilingKey("amy")'],
    title: 'Find neighbours without scanning',
    result: 'first=ada last=zoe\nfloor(amy)=ada ceiling(amy)=bob',
    say: 'floorKey gives the greatest key <= "amy", and ceilingKey gives the least key >= "amy". Both walk the tree in O(log n) steps.',
  },
  {
    name: 'subMap range',
    code: 'System.out.println("subMap(ada, zoe)=" + scores.subMap("ada", "zoe"));',
    mark: ['scores.subMap("ada", "zoe")'],
    title: 'Half-open range view',
    result: 'subMap(ada, zoe)={ada=95, bob=80}',
    say: 'subMap(from, to) includes "ada" and excludes "zoe". It returns a live view backed by the same tree.',
  },
  {
    name: 'TreeSet lower/higher',
    code: 'var ages = new TreeSet<>(List.of(10, 25, 40, 55));\nSystem.out.println("lower(25)=" + ages.lower(25) + " higher(25)=" + ages.higher(25));',
    mark: ['ages.lower(25)', 'ages.higher(25)'],
    title: 'Strictly less or strictly greater',
    result: 'lower(25)=10 higher(25)=40',
    say: 'TreeSet wraps a TreeMap. lower and higher are strict (< and >), unlike floor and ceiling (<= and >=).',
  },
];
