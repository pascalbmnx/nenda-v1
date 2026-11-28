/** Dynamic bus search results with live filters, sorting and empty/loading states. */
import { DESTINATIONS, cityName, terminalLabel } from '../data/destinations.js';
import { OPERATORS, BUS_CATEGORIES, getOperator, getCategory, formatTZS } from '../data/operators.js';
import { getRoute, formatDuration } from '../data/routes.js';
import { DEPARTURE_BUCKETS, amenityName } from '../data/buses.js';
import { DEFAULT_FILTERS, runSearch, applyFilters, sortTrips, priceBounds } from '../services/search.js';
import { isDestinationSaved, toggleSavedDestination } from '../services/storage.js';
import { t, localized } from '../i18n.js';
import { navigate } from '../router.js';
import { icon, esc, busArtwork, skeletonCards, emptyState, openModal, toast, formatDate, revealOnScroll } from '../components/ui.js';

function queryState(params) {
  const from = params.get('from') || 'dar';
  const to = params.get('to') || (from === 'dod' ? 'dar' : 'dod');
  return {
    from, to,
    date: params.get('date') || new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    passengers: Math.max(1, Math.min(6, Number(params.get('passengers')) || 1)),
    terminalFrom: params.get('tf') || '',
    terminalTo: params.get('tt') || '',
    operator: params.get('op') || ''
  };
}

function tripUrl(state, trip) {
  return `#/seats?bus=${encodeURIComponent(trip.id)}&from=${state.from}&to=${state.to}&date=${state.date}&passengers=${state.passengers}&tf=${state.terminalFrom}&tt=${state.terminalTo}`;
}

function busCard(trip, state, index) {
  const operator = getOperator(trip.operatorId);
  const category = getCategory(trip.categoryId);
  const fromTerminal = state.terminalFrom || getTerminalFallback(state.from);
  const toTerminal = state.terminalTo || getTerminalFallback(state.to);
  return `<article class="bus-card reveal delay-${index % 3}" data-bus-card>
    <div class="bus-card-art">${busArtwork(operator)}</div>
    <div class="bus-card-body">
      <div class="bus-card-top">
        <div class="operator-line"><span class="mini-logo" style="background:linear-gradient(140deg,${operator.color},${operator.color2})">${icon(operator.logo)}</span>
          <span><strong>${esc(localized(operator))}</strong><small>${esc(trip.busNumber)} · ${esc(localized(category))}</small></span></div>
        <span class="rating">${icon('star')}${trip.rating.toFixed(1)}</span>
      </div>
      <div class="bus-card-journey">
        <div class="journey-point"><strong>${esc(trip.depart)}</strong><span>${esc(terminalLabel(fromTerminal))}</span></div>
        <div class="journey-line"><span class="duration">${esc(formatDuration(trip.duration))}</span></div>
        <div class="journey-point" style="text-align:right"><strong>${esc(trip.arrive)}</strong><span>${esc(terminalLabel(toTerminal))}</span></div>
      </div>
      <div class="amenity-row">${trip.amenities.slice(0, 5).map((a) => `<span class="amenity" title="${esc(amenityName(a))}">${icon(amenityIcon(a))}${esc(amenityName(a))}</span>`).join('')}
        <span class="badge ${trip.categoryId === 'premium' || trip.categoryId === 'sleeper' ? 'premium' : ''}">${esc(localized(category))}</span></div>
      <div class="bus-card-foot">
        <div class="price"><strong>${esc(formatTZS(trip.price))}</strong><small>${esc(t('common.demo'))} · <span class="seats-left">${esc(t('results.seatsLeft', { n: trip.seatsAvailable }))}</span></small></div>
        <div class="bus-card-actions">
          <button type="button" class="btn btn-outline btn-sm" data-details="${esc(trip.id)}">${icon('eye')}${esc(t('results.viewDetails'))}</button>
          <button type="button" class="btn btn-primary btn-sm" data-select="${esc(trip.id)}">${icon('ticket')}${esc(t('results.selectSeats'))}</button>
        </div>
      </div>
    </div>
  </article>`;
}

function getTerminalFallback(cityId) {
  const city = DESTINATIONS.find((c) => c.id === cityId);
  return city?.terminals[0]?.id || '';
}

function amenityIcon(id) {
  const map = { wifi: 'wifi', ac: 'snow', usb: 'bolt', water: 'drop', snack: 'cup', toilet: 'door', tv: 'play', blanket: 'moon' };
  return map[id] || 'check';
}

export function render(params) {
  const state = queryState(params);
  const route = getRoute(state.from, state.to);
  const saved = isDestinationSaved(state.from, state.to);
  return `<section class="page-hero"><div class="container-wide">
    <div class="breadcrumb"><button data-go="home">${esc(t('nav.home'))}</button>${icon('chevronRight')}<span>${esc(t('nav.search'))}</span></div>
    <h1>${esc(cityName(state.from))} → ${esc(cityName(state.to))}</h1>
    <p>${esc(formatDate(state.date))} · ${state.passengers} ${esc(t('search.passengers').toLowerCase())} · ${route ? `${route.km} km · ${formatDuration(route.minutes)}` : ''}</p>
    <div class="row wrap mt-4">
      <button type="button" class="btn btn-outline btn-sm" data-go="home">${icon('edit')}${esc(t('results.parent'))}</button>
      <button type="button" class="btn btn-outline btn-sm" data-save-route>${icon('heart')}${esc(saved ? t('routes.saved') : t('routes.save'))}</button>
      <span class="badge warning">${icon('info')}${esc(t('common.demo'))}</span>
    </div>
  </div></section>
  <section class="section-sm"><div class="container-wide">
    <div class="toolbar"><div><span class="eyebrow">${esc(t('nav.search'))}</span><h2 class="mt-2">${esc(t('results.title'))}</h2><p class="text-muted mb-0" id="result-count">${esc(t('common.loading'))}…</p></div>
      <label class="row gap-2"><span class="field-label">${esc(t('results.sort'))}</span><select class="select-sm" id="sort-select">
        ${['departure', 'price-asc', 'price-desc', 'duration', 'rating', 'arrival', 'seats'].map((key) => `<option value="${key}">${esc(t(`results.sort.${key}`))}</option>`).join('')}
      </select></label>
    </div>
    <div class="results-layout">
      <aside class="filter-panel" aria-label="${esc(t('results.filters'))}">
        <div class="row-between"><h3>${esc(t('results.filters'))}</h3><button type="button" class="btn btn-ghost btn-sm" id="clear-filters">${esc(t('results.clear'))}</button></div>
        <div class="filter-group"><h4>${esc(t('results.price'))}</h4><div class="filter-value"><span>${esc(formatTZS(DEFAULT_FILTERS.minPrice))}</span><span id="price-max-label">—</span></div>
          <input type="range" class="range" id="price-range" min="0" max="100000" step="500" value="100000" aria-label="${esc(t('results.price'))}"></div>
        <div class="filter-group"><h4>${esc(t('results.time'))}</h4><div class="time-chips" id="time-chips">
          ${DEPARTURE_BUCKETS.map((bucket) => `<button type="button" class="time-chip" data-time="${bucket.id}">${esc(bucket.label)}</button>`).join('')}
        </div></div>
        <div class="filter-group"><h4>${esc(t('results.operator'))}</h4><div id="operator-filters"></div></div>
        <div class="filter-group"><h4>${esc(t('results.category'))}</h4>${BUS_CATEGORIES.map((cat) => `<label class="checkbox"><input type="checkbox" data-category="${cat.id}"><span>${esc(localized(cat))}</span></label>`).join('')}</div>
        <div class="filter-group"><h4>${esc(t('results.seats'))}</h4><input type="number" class="input" id="min-seats" min="1" max="44" value="1" aria-label="${esc(t('results.seats'))}"></div>
        <div class="sim-note">${icon('info')}<span>${esc(t('seats.note'))}</span></div>
      </aside>
      <div><div class="results-list" id="results-list" aria-live="polite">${skeletonCards(4)}</div></div>
    </div>
  </div></section>`;
}

export function mount(root, params) {
  const state = queryState(params);
  const allTrips = runSearch({ from: state.from, to: state.to, date: state.date, passengers: state.passengers });
  const bounds = priceBounds(allTrips);
  let trips = allTrips;
  const filters = { ...DEFAULT_FILTERS, maxPrice: bounds.max };
  if (state.operator) filters.operators = [state.operator];

  const list = root.querySelector('#results-list');
  const count = root.querySelector('#result-count');
  const range = root.querySelector('#price-range');
  range.max = String(bounds.max);
  range.min = String(bounds.min);
  range.value = String(bounds.max);
  root.querySelector('#price-max-label').textContent = formatTZS(bounds.max);

  root.querySelector('#operator-filters').innerHTML = OPERATORS.filter((op) => allTrips.some((t) => t.operatorId === op.id)).map((op) => `<label class="checkbox"><input type="checkbox" data-operator-filter="${op.id}" ${filters.operators.includes(op.id) ? 'checked' : ''}><span>${esc(localized(op, 'name'))}</span></label>`).join('') || `<span class="hint">${esc(t('common.none'))}</span>`;

  function draw() {
    const filtered = sortTrips(applyFilters(allTrips, filters), filters.sort);
    count.textContent = t('results.subtitle', { n: filtered.length });
    if (!filtered.length) {
      list.innerHTML = emptyState(t('results.empty'), t('results.emptyBody'), `<button type="button" class="btn btn-primary mt-4" id="reset-empty">${esc(t('results.clear'))}</button>`);
      list.querySelector('#reset-empty').addEventListener('click', resetFilters);
      return;
    }
    list.innerHTML = filtered.map((trip, i) => busCard(trip, state, i)).join('');
    bindCards(filtered);
    revealOnScroll(list);
  }

  function bindCards(visible) {
    list.querySelectorAll('[data-select]').forEach((btn) => btn.addEventListener('click', () => {
      const trip = visible.find((t) => t.id === btn.dataset.select);
      if (trip) navigate(tripUrl(state, trip));
    }));
    list.querySelectorAll('[data-details]').forEach((btn) => btn.addEventListener('click', () => {
      const trip = visible.find((t) => t.id === btn.dataset.details);
      if (trip) openTripDetails(trip, state);
    }));
  }

  function resetFilters() {
    Object.assign(filters, DEFAULT_FILTERS, { maxPrice: bounds.max });
    range.value = String(bounds.max);
    root.querySelector('#min-seats').value = '1';
    root.querySelectorAll('[data-time]').forEach((b) => b.classList.remove('active'));
    root.querySelectorAll('[data-category], [data-operator-filter]').forEach((input) => { input.checked = false; });
    root.querySelector('#sort-select').value = 'departure';
    draw();
  }

  range.addEventListener('input', () => {
    filters.maxPrice = Number(range.value);
    root.querySelector('#price-max-label').textContent = formatTZS(filters.maxPrice);
    draw();
  });
  root.querySelector('#sort-select').addEventListener('change', (event) => { filters.sort = event.target.value; draw(); });
  root.querySelectorAll('[data-time]').forEach((btn) => btn.addEventListener('click', () => {
    const id = btn.dataset.time;
    filters.times = filters.times.includes(id) ? filters.times.filter((x) => x !== id) : [...filters.times, id];
    btn.classList.toggle('active');
    draw();
  }));
  root.querySelectorAll('[data-category]').forEach((input) => input.addEventListener('change', () => {
    filters.categories = [...root.querySelectorAll('[data-category]:checked')].map((el) => el.dataset.category);
    draw();
  }));
  root.querySelectorAll('[data-operator-filter]').forEach((input) => input.addEventListener('change', () => {
    filters.operators = [...root.querySelectorAll('[data-operator-filter]:checked')].map((el) => el.dataset.operator);
    draw();
  }));
  root.querySelector('#min-seats').addEventListener('input', (event) => { filters.minSeats = Number(event.target.value) || 1; draw(); });
  root.querySelector('#clear-filters').addEventListener('click', resetFilters);
  root.querySelectorAll('[data-go]').forEach((btn) => btn.addEventListener('click', () => navigate('#/home')));
  root.querySelector('[data-save-route]').addEventListener('click', (event) => {
    const result = toggleSavedDestination({ from: state.from, to: state.to });
    event.currentTarget.innerHTML = `${icon('heart')}${esc(result.saved ? t('routes.saved') : t('routes.save'))}`;
    toast(result.saved ? t('toast.saved') : t('tickets.delete'), result.saved ? 'success' : 'info');
  });

  const timer = setTimeout(draw, 620);
  return () => clearTimeout(timer);
}

function openTripDetails(trip, state) {
  const operator = getOperator(trip.operatorId);
  const category = getCategory(trip.categoryId);
  const route = getRoute(trip.from, trip.to);
  const modal = openModal({
    title: `${localized(operator)} · ${trip.busNumber}`,
    size: 'wide',
    body: `<div class="grid grid-2">
      <div class="bus-card-art" style="min-height:170px">${busArtwork(operator)}</div>
      <div><span class="badge primary">${esc(localized(category))}</span><h3 class="mt-3">${esc(cityName(trip.from))} → ${esc(cityName(trip.to))}</h3>
        <p class="text-soft mt-2">${esc(formatDate(trip.date))} · ${esc(formatDuration(trip.duration))} · ${route?.km || '—'} km</p>
        <div class="summary-row"><span>${esc(t('results.duration'))}</span><strong>${esc(trip.depart)} – ${esc(trip.arrive)}</strong></div>
        <div class="summary-row"><span>${esc(t('results.rating'))}</span><strong>${trip.rating.toFixed(1)} / 5</strong></div>
        <div class="summary-row"><span>${esc(t('results.seatsLeft'))}</span><strong>${trip.seatsAvailable}</strong></div>
        <div class="summary-row"><span>${esc(t('ticket.fare'))}</span><strong>${esc(formatTZS(trip.price))}</strong></div>
      </div>
    </div>
    <div class="divider"></div>
    <h4>${esc(t('results.amenities'))}</h4>
    <div class="amenity-row mt-3">${trip.amenities.map((a) => `<span class="amenity">${icon(amenityIcon(a))}${esc(amenityName(a))}</span>`).join('')}</div>
    <div class="sim-note mt-4">${icon('info')}<span>${esc(t('seats.note'))}</span></div>
    <p class="hint mt-3">${esc(t('routes.via'))}: ${trip.via?.length ? trip.via.map((id) => cityName(id)).join(' → ') : t('routes.direct')}</p>`,
    foot: `<button type="button" class="btn btn-outline" data-close>${esc(t('common.close'))}</button><button type="button" class="btn btn-primary" data-go-seats>${icon('ticket')}${esc(t('results.selectSeats'))}</button>`
  });
  modal?.element.querySelector('[data-close]').addEventListener('click', () => modal.close(true));
  modal?.element.querySelector('[data-go-seats]').addEventListener('click', () => { modal.close(true); navigate(tripUrl(state, trip)); });
}
