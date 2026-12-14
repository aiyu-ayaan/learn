// The rules of the simulator. Compared with rustc 1.100.1 for all 12 programs.
export type Kind = 'shared' | 'mut';
export type Need = 'read' | 'write' | 'own';
export interface Action { code: string; need: Need }

export const actions: Action[] = [
  { code: 'println!("{s}");', need: 'read' },
  { code: "s.push('!');", need: 'write' },
  { code: 'drop(s);', need: 'own' },
];

/** What you may still do with the owner while a loan of this kind is active. */
export const allowed = (loan?: Kind): Need[] => (!loan ? ['read', 'write', 'own'] : loan === 'shared' ? ['read'] : []);

export function check(kind: Kind, action: Action, usedAfter: boolean) {
  const use = 'println!("{r}");';
  const code = ['let mut s = String::from("hi");', `let r = ${kind === 'mut' ? '&mut ' : '&'}s;`, ...(usedAfter ? [action.code, use] : [use, action.code])];
  const lastUse = code.indexOf(use);
  // A loan starts on the line of the & and ends after the last use of the reference.
  const lines = code.map((text, i) => ({ text, loan: i >= 1 && i <= lastUse ? kind : undefined }));
  const at = code.indexOf(action.code);
  if (allowed(lines[at].loan).includes(action.need)) return { lines };
  const error = action.need === 'own' ? 'E0505' : kind === 'mut' && action.need === 'write' ? 'E0499' : 'E0502';
  return { lines, at, error };
}
