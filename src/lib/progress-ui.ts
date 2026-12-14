// Shows saved progress on any page. Markup opts in with data attributes.
import { complete, read, reopen, start, type Progress } from './progress.ts';

/** Storage can be blocked. The site then works without saving. */
function save(action: (store: Storage) => void) {
  try { action(localStorage); } catch { document.querySelectorAll<HTMLElement>('[data-storage-error]').forEach((e) => (e.hidden = false)); }
}

function show() {
  let progress: Progress = { version: 1, lessons: {} };
  save((store) => (progress = read(store)));
  const done = (id: string) => !!progress.lessons[id]?.completedAt;

  for (const mark of document.querySelectorAll<HTMLElement>('[data-done]')) mark.hidden = !done(mark.dataset.done!);
  for (const row of document.querySelectorAll<HTMLElement>('[data-course-progress]')) {
    const prefix = `${row.dataset.courseProgress}/`;
    const count = Object.keys(progress.lessons).filter((id) => id.startsWith(prefix) && done(id)).length;
    row.hidden = count === 0 && 'whenStarted' in row.dataset;
    row.querySelector('progress')!.value = count;
    row.querySelector('[data-count]')!.textContent = String(count);
  }
  for (const button of document.querySelectorAll<HTMLElement>('[data-complete]')) {
    const finished = done(button.dataset.complete!);
    button.setAttribute('aria-pressed', String(finished));
    button.querySelector('[data-text]')!.textContent = finished ? 'Completed' : 'Mark as complete';
  }
  if (progress.last) {
    const { lesson } = progress.last;
    for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-continue]')) {
      const course = link.dataset.continue;
      if (course && !lesson.startsWith(`${course}/`)) continue;
      link.href = `/${lesson}`;
      link.hidden = false;
      if (course) link.textContent = 'Continue where you stopped';
    }
  }
}

/** The body changes with each page, so this is read every time. */
const lesson = () => document.body.dataset.lessonPage;
/** Draws attention to the tick of a lesson that was completed now, not to older ones. */
const celebrate = (id: string) => document.querySelectorAll(`[data-done="${id}"], [data-complete="${id}"]`).forEach((e) => e.classList.add('now-done'));

function open() {
  const id = lesson();
  if (id) save((store) => start(store, id));
  show();
}
document.addEventListener('click', (event) => {
  const button = (event.target as Element).closest<HTMLElement>('[data-complete]');
  if (!button) return;
  const id = button.dataset.complete!;
  const finished = button.getAttribute('aria-pressed') === 'true';
  save((store) => (finished ? reopen : complete)(store, id));
  show();
  if (!finished) celebrate(id);
});
/** Sent by the last question of a lesson when it is answered correctly. */
document.addEventListener('lesson-passed', () => {
  const id = lesson();
  if (!id) return;
  save((store) => complete(store, id));
  show();
  celebrate(id);
});
// Before the new page is painted, so the numbers never jump.
document.addEventListener('astro:after-swap', open);
open();
