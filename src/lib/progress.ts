// Progress in this browser. The format can later merge into an account: see development/docs/02-architecture.md.

export const KEY = 'learn.progress';
export interface Progress {
  version: 1;
  /** Keys are "<course>/<lesson ID>", never a URL. */
  lessons: Record<string, { startedAt: string; completedAt?: string }>;
  last?: { lesson: string; at: string };
}
type Store = Pick<Storage, 'getItem' | 'setItem'>;

const ID = /^[a-z0-9-]+\/[a-z]+-\d{2}$/;
const isDate = (value: unknown): value is string => typeof value === 'string' && !Number.isNaN(Date.parse(value));
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

function valid(value: unknown): boolean {
  if (!isObject(value) || value.version !== 1 || !isObject(value.lessons)) return false;
  const { last } = value;
  return Object.entries(value.lessons).every(([id, l]) =>
    ID.test(id) && isObject(l) && isDate(l.startedAt) && (l.completedAt === undefined || isDate(l.completedAt)))
    && (last === undefined || (isObject(last) && ID.test(String(last.lesson)) && isDate(last.at)));
}

/** Data that cannot be read is moved to a backup key, not deleted. */
export function read(store: Store): Progress {
  const text = store.getItem(KEY);
  if (text === null) return { version: 1, lessons: {} };
  try {
    const value: unknown = JSON.parse(text);
    if (valid(value)) return value as Progress;
  } catch { /* Not JSON: handled below. */ }
  store.setItem(`${KEY}.backup`, text);
  return { version: 1, lessons: {} };
}

function update(store: Store, lesson: string, now: string, change?: (entry: Progress['lessons'][string]) => void) {
  const progress = read(store);
  const entry = (progress.lessons[lesson] ??= { startedAt: now });
  change?.(entry);
  progress.last = { lesson, at: now };
  store.setItem(KEY, JSON.stringify(progress));
}

const today = () => new Date().toISOString();
export const start = (store: Store, lesson: string, now = today()) => update(store, lesson, now);
/** Keeps the first completion date. */
export const complete = (store: Store, lesson: string, now = today()) =>
  update(store, lesson, now, (entry) => { entry.completedAt ??= now; });
export const reopen = (store: Store, lesson: string, now = today()) =>
  update(store, lesson, now, (entry) => { delete entry.completedAt; });
