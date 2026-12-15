// The two views of a mind map page, and moving and zooming the large tree.
const MIN = 0.08, MAX = 1.5;
const find = () => document.querySelector<HTMLElement>('[data-tree]');
const tree = (view: HTMLElement) => view.firstElementChild as HTMLElement;
let zoom = 1;

/** Keeps the point at the middle of the view in place. */
function setZoom(view: HTMLElement, next: number) {
  const x = (view.scrollLeft + view.clientWidth / 2) / zoom;
  const y = (view.scrollTop + view.clientHeight / 2) / zoom;
  zoom = Math.min(MAX, Math.max(MIN, next));
  tree(view).style.zoom = String(zoom);
  view.scrollLeft = x * zoom - view.clientWidth / 2;
  view.scrollTop = y * zoom - view.clientHeight / 2;
  document.querySelector('[data-zoom-level]')!.textContent = `${Math.round(zoom * 100)}%`;
}
const centre = (view: HTMLElement) => view.scrollTo((view.scrollWidth - view.clientWidth) / 2, (view.scrollHeight - view.clientHeight) / 2);

function choose(all: boolean) {
  const view = find();
  if (!view) return;
  document.getElementById('view-all')!.hidden = !all;
  document.getElementById('view-sections')!.hidden = all;
  for (const button of document.querySelectorAll<HTMLElement>('[data-view]')) button.setAttribute('aria-pressed', String((button.dataset.view === 'all') === all));
  if (!all) return;
  zoom = 1;
  const fit = view.clientWidth / (tree(view).offsetWidth + 40);
  if (fit >= 0.6) {
    setZoom(view, Math.min(1, fit));
    view.scrollTo(0, 0); // the tree is tall, so start at its top
  } else {
    // The whole tree would be too small to read, so it starts at the top left: the course and its first section.
    setZoom(view, 0.6);
    view.scrollTo(0, 0);
  }
  view.classList.add('drawn');
}
/** #all opens the tree. Links to one section (#map-3) need the other view. */
function follow() {
  if (location.hash === '#all') choose(true);
  else {
    choose(false);
    if (location.hash.startsWith('#map-')) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
}

document.addEventListener('click', (event) => {
  const button = (event.target as Element).closest<HTMLElement>('[data-view], [data-zoom]');
  const view = find();
  if (!button || !view) return;
  if (button.dataset.view) {
    const all = button.dataset.view === 'all';
    history.replaceState(history.state, '', all ? '#all' : location.pathname);
    choose(all);
    return;
  }
  const fit = () => { view.previousElementSibling!.scrollIntoView(); setZoom(view, 1); setZoom(view, Math.min(view.clientWidth / (tree(view).offsetWidth + 20), view.clientHeight / (tree(view).offsetHeight + 80))); centre(view); };
  ({ in: () => setZoom(view, zoom * 1.25), out: () => setZoom(view, zoom / 1.25), fit, reset: () => setZoom(view, 1) })[button.dataset.zoom as 'in']();
});

// Touch scrolls by itself. A mouse can also drag.
let drag: { x: number; y: number; left: number; top: number } | undefined;
document.addEventListener('pointerdown', (event) => {
  const view = find();
  if (!view || event.pointerType !== 'mouse' || event.button || !view.contains(event.target as Node) || (event.target as Element).closest('a')) return;
  const box = view.getBoundingClientRect();
  if (event.clientX > box.left + view.clientWidth || event.clientY > box.top + view.clientHeight) return; // the scrollbars
  drag = { x: event.clientX, y: event.clientY, left: view.scrollLeft, top: view.scrollTop };
  view.dataset.dragging = '';
});
document.addEventListener('pointermove', (event) => {
  if (drag) find()?.scrollTo(drag.left + drag.x - event.clientX, drag.top + drag.y - event.clientY);
});
for (const end of ['pointerup', 'pointercancel']) document.addEventListener(end, () => { drag = undefined; delete find()?.dataset.dragging; });

// The router scrolls to #map-3 without a hashchange event, so the section must be visible before that.
document.addEventListener('click', (event) => {
  if ((event.target as Element).closest('[data-tree] a[href^="#"]')) choose(false);
}, { capture: true });
addEventListener('hashchange', follow);
document.addEventListener('astro:page-load', follow);
