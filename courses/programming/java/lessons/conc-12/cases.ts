// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'full crawl',
    title: 'Visit every reachable page once',
    code: 'Set<String> all = crawl("/", 2, 10, new AtomicBoolean(false));\nSystem.out.println("crawled " + all.size() + " pages");',
    mark: ['crawl("/", 2, 10'],
    result: 'crawled 5 pages',
    say: 'Even with cycles (/ -> /b -> /), ConcurrentHashMap.newKeySet().add(next) ensures each URL is queued at most once.',
  },
  {
    name: 'maxPages = 3',
    title: 'Stop at the page cap',
    code: 'Set<String> capped = crawl("/", 2, 3, new AtomicBoolean(false));\nSystem.out.println("capped " + capped.size() + " pages");',
    mark: ['3'],
    result: 'capped 3 pages',
    say: 'Checking visited.size() < maxPages stops new URLs from being queued once the cap is reached.',
  },
  {
    name: 'cancelled',
    title: 'Stop early on cancellation',
    code: 'AtomicBoolean cancel = new AtomicBoolean(true);\nSet<String> stopped = crawl("/", 2, 10, cancel);\nSystem.out.println("cancelled " + stopped.size() + " page");',
    mark: ['cancel'],
    result: 'cancelled 1 page',
    say: 'When cancelled is true, the loop exits immediately and returns only the start page.',
  },
];
