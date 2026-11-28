/** Interactive seat selection page with live fare calculation. */
import { cityName, terminalLabel } from '../data/destinations.js';
import { getOperator, getCategory, formatTZS } from '../data/operators.js';
import { formatDuration } from '../data/routes.js';
import { baseOccupiedSeats, fareBreakdown, isPremiumSeat } from '../data/buses.js';
import { tripFromQuery } from '../services/search.js';
import { getLocalOccupiedSeats } from '../services/storage.js';
import { t, localized } from '../i18n.js';
import { navigate } from '../router.js';
import { icon, esc, emptyState, toast, formatDate } from '../components/ui.js';
import { createSeatSelector } from '../components/seat-selector.js';

function baseQuery(params) {
  return {
    from: params.get('from') || '', to: params.get('to') || '', date: params.get('date') || '',
    tf: params.get('tf') || '', tt: params.get('tt') || '',
    passengers: Math.max(1, Math.min(6, Number(params.get('passengers')) || 1))
  };
}

export function render(params) {
  const found = tripFromQuery(params);
  if (!found) {
    return `<section class="section"><div class="container">${emptyState(t('results.empty'), t('results.emptyBody'), `<a class="btn btn-primary mt-4" href="#/search">${icon('search')}${esc(t('nav.search'))}</a>`)}</div></section>`;
  }
  const { trip, passengers } = found;
  const operator = getOperator(trip.operatorId);
  return `<section class="page-hero"><div class="container-wide">
    <div class="breadcrumb"><button data-go="search">${esc(t('nav.search'))}</button>${icon('chevronRight')}<span>${esc(t('seats.title'))}</span></div>
    <h1>${esc(t('seats.title'))}</h1>
    <p>${esc(cityName(trip.from))} → ${esc(cityName(trip.to))} · ${esc(formatDate(trip.date))} · ${localized(operator)} · ${esc(trip.depart)}</p>
  </div></section>
  <section class="section-sm"><div class="container-wide booking-layout">
    <div class="panel">
      <div class="panel-head"><div><h2>${esc(t('seats.title'))}</h2><p class="text-muted mb-0">${esc(t('seats.subtitle'))}</p></div><span class="badge primary">${icon('users')}${passengers} ${esc(t('search.passengers').toLowerCase())}</span></div>
      <div id="seat-map"></div>
      <div class="sim-note mt-5">${icon('info')}<span>${esc(t('seats.note'))}</span></div>
    </div>
    <aside class="panel summary-card" id="summary-card">
      <div class="panel-head"><h2>${esc(t('seats.summary'))}</h2>${icon('ticket')}</div>
      <div class="summary-row"><span>${esc(t('ticket.operator'))}</span><strong>${esc(localized(operator))}</strong></div>
      <div class="summary-row"><span>${esc(t('ticket.category'))}</span><strong>${esc(localized(getCategory(trip.categoryId)))}</strong></div>
      <div class="summary-row"><span>${esc(t('results.duration'))}</span><strong>${esc(trip.depart)} – ${esc(trip.arrive)} · ${formatDuration(trip.duration)}</strong></div>
      <div class="summary-row"><span>${esc(t('ticket.departureTerminal'))}</span><strong>${esc(terminalLabel(params.get('tf') || ''))}</strong></div>
      <div class="summary-row"><span>${esc(t('ticket.destinationTerminal'))}</span><strong>${esc(terminalLabel(params.get('tt') || ''))}</strong></div>
      <div class="divider"></div>
      <div class="row-between"><span class="text-muted" style="font-size:.78rem">${esc(t('seats.selected'))}</span><span id="seat-chips" class="selected-seats"></span></div>
      <div class="summary-row mt-3"><span>${esc(t('seats.fare'))}</span><strong id="summary-fare">${formatTZS(0)}</strong></div>
      <div class="summary-row"><span>${esc(t('seats.fee'))}</span><strong id="summary-fee">${formatTZS(0)}</strong></div>
      <div class="summary-row summary-total"><span>${esc(t('seats.total'))}</span><strong id="summary-total">${formatTZS(0)}</strong></div>
      <button type="button" class="btn btn-primary btn-block btn-lg mt-5" id="continue-btn" disabled>${icon('arrowRight')}${esc(t('seats.continue'))}</button>
      <button type="button" class="btn btn-ghost btn-block mt-3" data-go="search">${icon('arrowLeft')}${esc(t('common.back'))}</button>
      <div class="local-badge mt-4">${icon('lock')}${esc(t('common.local'))}</div>
    </aside>
  </div></section>`;
}

export function mount(root, params) {
  const found = tripFromQuery(params);
  if (!found) return null;
  const { trip, passengers, from, to, date } = found;
  const base = baseQuery(params);
  const query = { ...params };
  const occupied = [...new Set([...baseOccupiedSeats(trip), ...getLocalOccupiedSeats(trip.id)])];
  let selected = [];

  const chips = root.querySelector('#seat-chips');
  const fareEl = root.querySelector('#summary-fare');
  const feeEl = root.querySelector('#summary-fee');
  const totalEl = root.querySelector('#summary-total');
  const continueBtn = root.querySelector('#continue-btn');

  function update(seats) {
    selected = seats;
    const breakdown = fareBreakdown(trip, seats);
    chips.innerHTML = seats.length ? seats.map((id) => `<span class="seat-chip">${esc(id)}${isPremiumSeat(id) ? ' · ' + esc(t('seats.premium')) : ''}</span>`).join('') : `<span class="hint">${esc(t('common.none'))}</span>`;
    fareEl.textContent = formatTZS(breakdown.fare);
    feeEl.textContent = formatTZS(breakdown.fee);
    totalEl.textContent = formatTZS(breakdown.total);
    continueBtn.disabled = seats.length === 0;
  }

  const selector = createSeatSelector({
    container: root.querySelector('#seat-map'),
    trip, occupiedSeats: occupied, maxSeats: passengers, onChange: update
  });

  continueBtn.addEventListener('click', () => {
    if (!selected.length) { toast(t('seats.none'), 'warning'); return; }
    const url = `#/checkout?bus=${encodeURIComponent(trip.id)}&from=${from}&to=${to}&date=${date}&passengers=${passengers}&tf=${base.tf}&tt=${base.tt}&seats=${selected.join(',')}`;
    navigate(url);
  });
  root.querySelectorAll('[data-go]').forEach((btn) => btn.addEventListener('click', () => navigate('#/search')));
  update([]);
  return () => { /* selector has no timers */ };
}
