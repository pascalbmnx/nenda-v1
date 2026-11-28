/** Ticket collection with status tabs, local record management and saved routes. */
import { cityName } from '../data/destinations.js';
import { getOperator, formatTZS } from '../data/operators.js';
import { ticketGroups, cancelBooking } from '../services/booking.js';
import { getTickets, deleteTicket, getSavedDestinations, toggleSavedDestination } from '../services/storage.js';
import { t, language } from '../i18n.js';
import { navigate } from '../router.js';
import { icon, esc, emptyState, skeletonCards, toast, confirmDialog, shareSummary, formatDate, revealOnScroll } from '../components/ui.js';

const TABS = [
  ['all', 'tickets.all'], ['upcoming', 'tickets.upcoming'], ['active', 'tickets.active'],
  ['completed', 'tickets.completed'], ['cancelled', 'tickets.cancelled']
];

export function render() {
  const saved = getSavedDestinations();
  return `<section class="page-hero"><div class="container-wide">
    <div class="breadcrumb"><button data-go="home">${esc(t('nav.home'))}</button>${icon('chevronRight')}<span>${esc(t('nav.tickets'))}</span></div>
    <h1>${esc(t('tickets.title'))}</h1><p>${esc(t('tickets.subtitle'))}</p>
    <div class="row wrap mt-4"><a class="btn btn-primary btn-sm" href="#/search">${icon('search')}${esc(t('nav.search'))}</a><span class="badge warning">${icon('info')}${esc(t('common.local'))}</span></div>
  </div></section>
  <section class="section-sm"><div class="container-wide">
    <div class="tabs" role="tablist" aria-label="${esc(t('tickets.title'))}">
      ${TABS.map(([id, label], i) => `<button type="button" role="tab" class="tab ${i === 0 ? 'active' : ''}" data-tab="${id}" aria-selected="${i === 0}">${esc(t(label))}</button>`).join('')}
    </div>
    <div id="ticket-list" aria-live="polite">${skeletonCards(2)}</div>
  </div></section>
  <section class="section-sm" style="padding-top:0"><div class="container-wide">
    <div class="section-head"><div><span class="eyebrow">${esc(t('profile.saved'))}</span><h2 class="mt-3">${esc(t('profile.saved'))}</h2></div></div>
    <div class="grid grid-3" id="saved-list">${saved.length ? saved.map((route) => savedCard(route)).join('') : emptyState(t('profile.empty'), t('routes.subtitle'))}</div>
  </div></section>`;
}

function savedCard(route) {
  return `<div class="saved-place" data-saved="${esc(route.from)}|${esc(route.to)}">
    ${icon('heart')}<div class="grow"><strong>${esc(cityName(route.from))} → ${esc(cityName(route.to))}</strong><small class="text-muted">${esc(t('routes.search'))}</small></div>
    <button type="button" class="btn btn-primary btn-sm" data-saved-search="${esc(route.from)}|${esc(route.to)}">${esc(t('common.search'))}</button>
    <button type="button" class="icon-btn" data-saved-remove="${esc(route.from)}|${esc(route.to)}" aria-label="${esc(t('common.delete'))}">${icon('trash')}</button>
  </div>`;
}

function ticketRow(ticket) {
  const op = getOperator(ticket.operatorId);
  const statusText = ticket.status === 'cancelled' ? t('tickets.cancelled') : ticket.status === 'completed' ? t('tickets.completed') : t('tickets.upcoming');
  const statusClass = ticket.status === 'cancelled' ? 'danger' : ticket.status === 'completed' ? 'success' : 'primary';
  return `<article class="ticket-row reveal">
    <span class="badge ${statusClass}">${icon(ticket.status === 'cancelled' ? 'x' : 'checkCircle')}${esc(statusText)}</span>
    <div class="route-mini"><strong>${esc(cityName(ticket.from))} → ${esc(cityName(ticket.to))}</strong>
      <small>${esc(formatDate(ticket.date))} · ${esc(ticket.depart)} · ${esc(language() === 'sw' ? (op.nameSw || op.name) : op.name)} · ${esc(ticket.seats.join(', '))}</small></div>
    <div style="text-align:right"><strong>${formatTZS(ticket.total)}</strong><small class="text-muted mono" style="display:block">${esc(ticket.reference)}</small></div>
    <div class="row-actions">
      <button type="button" class="btn btn-outline btn-sm" data-action="view" data-ref="${esc(ticket.reference)}">${icon('eye')}${esc(t('tickets.view'))}</button>
      <button type="button" class="btn btn-outline btn-sm" data-action="track" data-ref="${esc(ticket.reference)}">${icon('route')}${esc(t('tickets.track'))}</button>
      <button type="button" class="btn btn-outline btn-sm" data-action="share" data-ref="${esc(ticket.reference)}" aria-label="${esc(t('ticket.share'))}">${icon('share')}</button>
      ${ticket.status === 'confirmed' ? `<button type="button" class="btn btn-danger btn-sm" data-action="cancel" data-ref="${esc(ticket.reference)}">${esc(t('tickets.cancel'))}</button>` : ''}
      <button type="button" class="icon-btn" data-action="delete" data-ref="${esc(ticket.reference)}" aria-label="${esc(t('tickets.delete'))}">${icon('trash')}</button>
    </div>
  </article>`;
}

export async function mount(root) {
  const container = root.querySelector('#ticket-list');
  let all = await getTickets();
  let activeTab = 'all';

  function draw() {
    const groups = ticketGroups(all);
    const list = groups[activeTab] || [];
    if (!list.length) {
      container.innerHTML = emptyState(t('tickets.empty'), t('tickets.emptyBody'), `<a class="btn btn-primary mt-4" href="#/search">${icon('search')}${esc(t('nav.search'))}</a>`);
      return;
    }
    container.innerHTML = `<div class="ticket-list">${list.map(ticketRow).join('')}</div>`;
    container.querySelectorAll('[data-action]').forEach((btn) => btn.addEventListener('click', async () => {
      const ref = btn.dataset.ref;
      const action = btn.dataset.action;
      if (action === 'view') navigate(`#/ticket?ref=${ref}`);
      if (action === 'track') navigate(`#/tracking?ref=${ref}`);
      if (action === 'share') {
        const ticket = all.find((t) => t.reference === ref);
        if (ticket) await shareSummary(t('share.body', { from: cityName(ticket.from), to: cityName(ticket.to), date: ticket.date, seats: ticket.seats.join(', '), ref }), 'NENDA');
      }
      if (action === 'cancel') {
        const ok = await confirmDialog({ title: t('tickets.cancel'), message: t('checkout.confirmBody'), confirmLabel: t('common.confirm'), danger: true });
        if (ok) { await cancelBooking(ref); all = await getTickets(); draw(); toast(t('common.done'), 'success'); }
      }
      if (action === 'delete') {
        const ok = await confirmDialog({ title: t('tickets.delete'), message: t('tickets.deleteConfirm'), confirmLabel: t('common.delete'), danger: true });
        if (ok) { await deleteTicket(ref); all = await getTickets(); draw(); toast(t('toast.deleted'), 'success'); }
      }
    }));
    revealOnScroll(container);
  }

  root.querySelectorAll('[data-tab]').forEach((btn) => btn.addEventListener('click', () => {
    activeTab = btn.dataset.tab;
    root.querySelectorAll('[data-tab]').forEach((b) => {
      const active = b === btn;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    draw();
  }));
  root.querySelectorAll('[data-saved-search]').forEach((btn) => btn.addEventListener('click', () => {
    const [from, to] = btn.dataset.savedSearch.split('|');
    navigate(`#/search?from=${from}&to=${to}`);
  }));
  root.querySelectorAll('[data-saved-remove]').forEach((btn) => btn.addEventListener('click', () => {
    const [from, to] = btn.dataset.savedRemove.split('|');
    toggleSavedDestination({ from, to });
    btn.closest('.saved-place').remove();
    toast(t('tickets.delete'), 'info');
  }));
  root.querySelector('[data-go]').addEventListener('click', () => navigate('#/home'));
  draw();
}
