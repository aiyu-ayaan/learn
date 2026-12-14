// The same state machine as the Rust code in the lesson.
export const prices = { Water: 100, Juice: 250 };
export type Item = keyof typeof prices;
export type Machine = { state: 'Ready' } | { state: 'Paid'; sum: number } | { state: 'Sold'; item: Item; change: number };
export type Action = { type: 'Insert'; coin: number } | { type: 'Choose'; item: Item } | { type: 'Take' };

export function next(machine: Machine, action: Action): Machine {
  if (action.type === 'Insert' && machine.state === 'Ready') return { state: 'Paid', sum: action.coin };
  if (action.type === 'Insert' && machine.state === 'Paid') return { state: 'Paid', sum: machine.sum + action.coin };
  if (action.type === 'Choose' && machine.state === 'Paid' && machine.sum >= prices[action.item])
    return { state: 'Sold', item: action.item, change: machine.sum - prices[action.item] };
  if (action.type === 'Take' && machine.state === 'Sold') return { state: 'Ready' };
  return machine;
}
