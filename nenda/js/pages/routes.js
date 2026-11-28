/** Popular route explorer with route information, saving and quick search. */
import { DESTINATIONS, cityName } from '../data/destinations.js';
import { ROUTES, popularRoutes, getRoute, formatDuration } from '../data/routes.js';
import { formatTZS } from '../data/operators.js';
import { getSavedDestinations, getRecentSearches, toggleSavedDestination, isDestinationSaved } from '../services/storage.js';
import { t, language } from '../i18n.js';
import { navigate } from '../router.js';
import { icon, esc, emptyState, toast, openModal, revealOnScroll } from '../components/ui.js';

export function render() {
  const routes = popularRoutes(12);
  const recent = getRecentSearches(5);
  const saved = getSavedDestinations();
  return `<section class="page-hero"><div class="container-wide">
    <div class="breadcrumb"><button data-go="home">${esc(t('nav.home'))}</button>${icon('chevronRight')}<span>${esc(t('nav.routes'))}</span></div>
    <h1>${esc(t('routes.title'))}</h1><p>${esc(t('routes.subtitle'))}</p>
  </div></section>
  <section class="section-sm"><div class="container-wide">
    <div class="toolbar"><div><span class="eyebrow">${esc(t('nav.routes'))}</span><h2 class="mt-2">${esc(t('routes.title'))}</h2></div>
      <div class="city-search" style="margin:0;width:min(100%,320px)">${icon('search')}<input type="search" id="route-query" placeholder="${esc(t('common.search'))}" aria-label="${esc(t('common.search'))}"></div>
    </div>
    <div class="grid grid-3" id="route-grid">${routes.map((route) => routeCard(route)).join('')}</div>
    <div id="route-empty" class="hidden">${emptyState(t('results.empty'), t('results.emptyBody'))}</div>
  </div></section>
  <section class="section-sm" style="padding-top:0"><div class="container-wide grid grid-2">
    <div class="panel"><div class="panel-head"><h2>${esc(t('profile.saved'))}</h2>${icon('heart')}</div>
      <div class="row wrap gap-2">${saved.length ? saved.map((r) => `<button type="button" class="recent-chip" data-saved-route="${r.from}|${r.to}">${esc(cityName(r.from))} → ${esc(cityName(r.to))}</button>`).join('') : `<span class="hint">${esc(t('profile.empty'))}</span>`}</div>
    </div>
    <div class="panel"><div class="panel-head"><h2>${esc(t('search.recent'))}</h2>${icon('clock')}</div>
      <div class="row wrap gap-2">${recent.length ? recent.map((r) => `<button type="button" class="recent-chip" data-recent-route="${r.from}|${r.to}">${esc(cityName(r.from))} → ${esc(cityName(r.to))}</button>`).join('') : `<span class="hint">${esc(t('profile.empty'))}</span>`}</div>
    </div>
  </div></section>`;
}

function routeCard(route) {
  const saved = isDestinationSaved(route.from, route.to);
  return `<article class="feature-card reveal" data-route-card data-search="${`${cityName(route.from)} ${cityName(route.to)}`.toLowerCase()}">
    <div class="row-between"><span class="badge primary">${icon('route')}${esc(t('routes.info'))}</span><strong class="text-primary">${esc(t('home.from'))} ${formatTZS(route.price)}</strong></div>
    <h3 class="mt-4">${esc(cityName(route.from))} → ${esc(cityName(route.to))}</h3>
    <div class="row gap-4 mt-3 wrap"><span class="row gap-2 text-soft">${icon('route')}${route.km} km</span><span class="row gap-2 text-soft">${icon('clock')}${formatDuration(route.minutes)}</span></div>
    <div class="divider"></div>
    <div class="row gap-2 wrap">
      <button type="button" class="btn btn-primary btn-sm" data-search-route="${route.from}|${route.to}">${icon('search')}${esc(t('routes.search'))}</button>
      <button type="button" class="btn btn-outline btn-sm" data-info-route="${route.from}|${route.to}">${icon('info')}${esc(t('common.details'))}</button>
      <button type="button" class="icon-btn" data-save-route="${route.from}|${route.to}" aria-label="${esc(t('routes.save'))}">${icon('heart')}</button>
    </div>
    ${saved ? `<span class="badge success mt-3">${icon('check')}${esc(t('routes.saved'))}</span>` : ''}
  </article>`;
}

export function mount(root) {
  root.querySelector('[data-go]').addEventListener('click', () => navigate('#/home'));
  const cards = [...root.querySelectorAll('[data-route-card]')];
  const query = root.querySelector('#route-query');
  query.addEventListener('input', () => {
    const q = query.value.toLowerCase().trim();
    let shown = 0;
    cards.forEach((card) => {
      const match = !q || card.dataset.search.includes(q);
      card.classList.toggle('hidden', !match);
      if (match) shown += 1;
    });
    root.querySelector('#route-grid').classList.toggle('hidden', shown === 0);
    root.querySelector('#route-empty').classList.toggle('hidden', shown !== 0);
  });
  root.querySelectorAll('[data-search-route], [data-saved-route], [data-recent-route]').forEach((btn) => btn.addEventListener('click', () => {
    const value = btn.dataset.searchRoute || btn.dataset.savedRoute || btn.dataset.recentRoute;
    const [from, to] = value.split('|');
    navigate(`#/search?from=${from}&to=${to}`);
  }));
  root.querySelectorAll('[data-save-route]').forEach((btn) => btn.addEventListener('click', () => {
    const [from, to] = btn.dataset.saveRoute.split('|');
    const result = toggleSavedDestination({ from, to });
    toast(result.saved ? t('toast.saved') : t('tickets.delete'), result.saved ? 'success' : 'info');
    import('../router.js').then((m) => m.rerender());
  }));
  root.querySelectorAll('[data-info-route]').forEach((btn) => btn.addEventListener('click', () => {
    const [from, to] = btn.dataset.infoRoute.split('|');
    const route = getRoute(from, to);
    if (!route) return;
    const modal = openModal({
      title: `${cityName(from)} → ${cityName(to)}`,
      size: 'small',
      body: `<div class="summary-row"><span>${esc(t('routes.distance'))}</span><strong>${route.km} km</strong></div>
        <div class="summary-row"><span>${esc(t('routes.duration'))}</span><strong>${formatDuration(route.minutes)}</strong></div>
        <div class="summary-row"><span>${esc(t('ticket.fare'))}</span><strong>${formatTZS(route.price)}</strong></div>
        <div class="summary-row"><span>${esc(t('routes.via'))}</span><strong>${route.via?.length ? route.via.map((id) => cityName(id)).join(' → ') : esc(t('routes.direct'))}</strong></div>
        <div class="sim-note mt-4">${icon('info')}<span>${esc(t('seats.note'))}</span></div>`,
      foot: `<button type="button" class="btn btn-outline" data-close>${esc(t('common.close'))}</button><button type="button" class="btn btn-primary" data-go-route>${icon('search')}${esc(t('routes.search'))}</button>`
    });
    modal?.element.querySelector('[data-close]').addEventListener('click', () => modal.close(true));
    modal?.element.querySelector('[data-go-route]').addEventListener('click', () => { modal.close(true); navigate(`#/search?from=${from}&to=${to}`); });
  }));
  revealOnScroll(root);
}
