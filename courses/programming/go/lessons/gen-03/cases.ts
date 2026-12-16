// Results from real runs with go1.22.2 linux/amd64.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Declare',
    title: 'Zero value is ready to use',
    code: `var s Stack[string]
s.Push("a")
s.Push("b")`,
    mark: ['Stack[string]'],
    result: `items: ["a", "b"]`,
    say: 'Instantiating Stack[string] sets T = string. Its zero value has a nil slice, which append handles.',
  },
  {
    name: 'Method receiver',
    title: 'Methods repeat [T] on the receiver',
    code: `func (s *Stack[T]) Pop() (T, bool) {
	if len(s.items) == 0 {
		var zero T
		return zero, false
	}
	top := s.items[len(s.items)-1]
	s.items = s.items[:len(s.items)-1]
	return top, true
}`,
    mark: ['(s *Stack[T])'],
    result: `b true 1`,
    say: 'Methods on Stack[T] bind the type parameter T on the receiver, without adding a new [U] on the method.',
  },
  {
    name: 'Limit: no method [U]',
    title: 'Methods cannot introduce new type parameters',
    code: `type Box[T any] struct{ val T }

func (b Box[T]) Map[U any](f func(T) U) Box[U] {
	return Box[U]{val: f(b.val)}
}`,
    mark: ['Map[U any]'],
    result: `syntax error: method must have no type parameters`,
    say: 'Write a top-level function Map[T, U any](b Box[T], f func(T) U) Box[U] instead.',
  },
];
