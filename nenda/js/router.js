/** Tiny hash router with per-page mount / cleanup lifecycle. */
import * as home from './pages/home.js';
import * as search from './pages/search.js';
import * as seats from './pages/seats.js';
import * as booking from './pages/booking.js';
import * as tickets from './pages/tickets.js';
import * as ticket from './pages/ticket.js';
import * as tracking from './pages/tracking.js';
import * as profile from './pages/profile.js';
import * as routes from './pages/routes.js';
import * as help from './pages/help.js';
import { updateNav } from './components/navbar.js';
import { icon, esc, emptyState } from './components/ui.js';
import { t } from './i18n.js';

const PAGES = {
  home, search, seats, booking, checkout: booking, tickets, ticket, tracking, profile, routes, help
};

const DEFAULT_ROUTE = { name: 'home', params: new URLSearchParams() };
let current = DEFAULT_ROUTE;
let cleanup = null;
let initialized = false;

export function parseHash(hash = window.location.hash) {
  const raw = hash.replace(/^#\/?/, '');
  const [path, query = ''] = raw.split('?');
  const name = path || 'home';
  return { name: PAGES[name] ? name : 'not-found', params: new URLSearchParams(query) };
}

export function currentRoute() {
  return current;
}

export function navigate(path) {
  const next = path.startsWith('#') ? path : `#${path.startsWith('/') ? path : `/${path}`}`;
  if (window.location.hash === next) renderRoute();
  else window.location.hash = next;
}

export function rerender() {
  renderRoute();
}

async function renderRoute() {
  const root = document.getElementById('app');
  if (!root) return;
  const route = parseHash();
  current = route;
  if (typeof cleanup === 'function') {
    try { cleanup(); } catch (e) { /* ignore page cleanup errors */ }
  }
  cleanup = null;
  const page = PAGES[route.name];
  root.classList.add('leaving');
  await new Promise((resolve) => setTimeout(resolve, 120));
  root.classList.remove('leaving');

  if (!page) {
    root.innerHTML = `<section class="section"><div class="container">${emptyState('404 — Page not found', t('results.emptyBody'), `<a class="btn btn-primary mt-4" href="#/home">${icon('home')}${esc(t('nav.home'))}</a>`)}</div></section>`;
  } else {
    try {
      root.innerHTML = await page.render(route.params);
      if (typeof page.mount === 'function') cleanup = page.mount(root, route.params) || null;
    } catch (error) {
      console.error('NENDA page render error:', error);
      root.innerHTML = `<section class="section"><div class="container">${emptyState(t('toast.error'), String(error && error.message ? error.message : error))}</div></section>`;
    }
  }
  document.getElementById('main')?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  updateNav();
  import('./components/ui.js').then(({ revealOnScroll }) => revealOnScroll(root));
}

export function initRouter() {
  if (initialized) return;
  initialized = true;
  window.addEventListener('hashchange', renderRoute);
  if (!window.location.hash) window.location.hash = '#/home';
  renderRoute();
}
