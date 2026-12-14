// Changes pages without a reload: loading state, the course list beside a lesson, and drawings that appear.
const root = document.documentElement;
let waiting = 0;
let scroll = 0;
const list = () => document.getElementById('course-content');

// Most pages are fetched before the click, so a quick change shows no loading state at all.
document.addEventListener('astro:before-preparation', () => {
  clearTimeout(waiting);
  waiting = window.setTimeout(() => (root.dataset.loading = ''), 180);
});
document.addEventListener('astro:before-swap', () => {
  clearTimeout(waiting);
  scroll = list()?.scrollTop ?? 0;
});

/** The list stays in place between lessons, so the marked lesson is moved here. */
function mark(keep: boolean) {
  const aside = list();
  if (!aside) return;
  aside.querySelector('[aria-current]')?.removeAttribute('aria-current');
  const here = [...aside.querySelectorAll('a')].find((a) => a.pathname === location.pathname.replace(/\/$/, ''));
  if (!here) return;
  here.setAttribute('aria-current', 'page');
  here.closest('details')!.open = true;
  if (keep) aside.scrollTop = scroll;
  const row = here.getBoundingClientRect();
  const box = aside.getBoundingClientRect();
  // Next and Previous can lead to a lesson outside the visible part.
  if (!keep || row.top < box.top || row.bottom > Math.min(box.bottom, innerHeight)) aside.scrollTop += row.top - box.top - aside.clientHeight / 3;
}
let course = location.pathname.split('/')[1];
document.addEventListener('astro:after-swap', () => {
  delete root.dataset.loading;
  const next = location.pathname.split('/')[1];
  mark(next === course);
  course = next;
});
mark(false);

const seen = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) if (isIntersecting) { target.classList.add('drawn'); seen.unobserve(target); }
});
document.addEventListener('astro:page-load', () => document.querySelectorAll('.map').forEach((map) => seen.observe(map)));
export {};
