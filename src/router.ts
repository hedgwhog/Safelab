import { pages, type Page } from './pages';

type Listener = (page: Page) => void;
const listeners: Listener[] = [];

function find(path: string): Page {
  const clean = path.replace(/\/+$/, '') || '/';
  return pages.find((p) => p.path === clean) ?? pages[0];
}

function show(page: Page) {
  if (location.pathname !== page.path) history.replaceState(null, '', page.path);
  listeners.forEach((fn) => fn(page));
}

export function onNavigate(fn: Listener) {
  listeners.push(fn);
}

export function navigate(path: string) {
  if (path !== location.pathname) history.pushState(null, '', path);
  show(find(path));
}

export function startRouter() {
  // catch internal links
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-link]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(a.pathname);
  });
  window.addEventListener('popstate', () => show(find(location.pathname)));
  show(find(location.pathname));
}
