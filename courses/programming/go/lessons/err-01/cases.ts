// Results from real runs with go1.22.2 linux/amd64.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Return nil',
    title: 'Success returns the value and nil',
    code: `p, err := parsePort("8080")
if err != nil {
	fmt.Println("err:", err)
	return
}
fmt.Println("port:", p)`,
    mark: ['err != nil'],
    result: `port: 8080`,
    say: 'When parsePort succeeds, err is nil, so the if branch is skipped and p holds 8080.',
  },
  {
    name: 'Return error',
    title: 'Failure returns a zero value and an error',
    code: `p, err := parsePort("70000")
if err != nil {
	fmt.Println("err:", err)
	return
}
fmt.Println("port:", p)`,
    mark: ['p, err := parsePort("70000")'],
    result: `err: parse port "70000": out of range 70000`,
    say: 'parsePort returns 0 for p and a non-nil error. The caller sees err != nil and stops before using p.',
  },
  {
    name: 'Add context',
    title: 'Wrap the lower error with where it happened',
    code: `n, err := strconv.Atoi("abc")
if err != nil {
	return 0, fmt.Errorf("parse port %q: %w", "abc", err)
}`,
    mark: ['fmt.Errorf("parse port %q: %w", "abc", err)'],
    result: `err: parse port "abc": strconv.Atoi: parsing "abc": invalid syntax`,
    say: 'fmt.Errorf adds your message in front of the original error so the caller knows which step failed.',
  },
  {
    name: 'Ignore error',
    title: 'Discarding err hides the failure',
    code: `n, _ := strconv.Atoi("abc")
fmt.Println("n:", n)`,
    mark: ['n, _'],
    result: `n: 0`,
    say: 'With _, the program keeps going and prints 0, the zero value of int, as if "abc" meant port 0.',
  },
];
