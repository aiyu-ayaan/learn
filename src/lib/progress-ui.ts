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

const page = document.body.dataset.lessonPage;
if (page) save((store) => start(store, page));
document.addEventListener('click', (event) => {
  const button = (event.target as Element).closest<HTMLElement>('[data-complete]');
  if (!button) return;
  const id = button.dataset.complete!;
  save((store) => (button.getAttribute('aria-pressed') === 'true' ? reopen : complete)(store, id));
  show();
});
/** Sent by the last question of a lesson when it is answered correctly. */
document.addEventListener('lesson-passed', () => {
  if (page) save((store) => complete(store, page));
  show();
});
show();
