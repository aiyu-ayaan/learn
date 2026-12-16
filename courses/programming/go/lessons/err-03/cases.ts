// Results from real runs with go1.22.2 linux/amd64.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Sentinel',
    title: 'One fixed value for one known condition',
    code: `var ErrEmpty = errors.New("empty port")

if p == 0 {
	return ErrEmpty
}
// Caller:
errors.Is(err, ErrEmpty)`,
    mark: ['var ErrEmpty = errors.New("empty port")'],
    result: `true`,
    say: 'Use a sentinel variable when the caller only needs to know which fixed condition happened, with no extra fields.',
  },
  {
    name: 'Formatted',
    title: 'One-off message with values',
    code: `if p < 0 {
	return fmt.Errorf("port %d must be positive", p)
}`,
    mark: ['fmt.Errorf("port %d must be positive", p)'],
    result: `port -1 must be positive`,
    say: 'Use fmt.Errorf when a human-readable message is enough and callers do not inspect fields in code.',
  },
  {
    name: 'Struct type',
    title: 'Structured fields plus Unwrap',
    code: `type PortError struct {
	Port int
	Err  error
}

func (e *PortError) Error() string {
	return fmt.Sprintf("port %d: %v", e.Port, e.Err)
}

func (e *PortError) Unwrap() error { return e.Err }`,
    mark: ['Error() string', 'Unwrap() error'],
    result: `bad port: 70000 msg: port 70000: out of range`,
    say: 'Use a struct when callers need structured data like e.Port via errors.As, and add Unwrap() so errors.Is still sees e.Err.',
  },
];
