/** Live-style tracking simulation using Leaflet/OpenStreetMap with an offline fallback map. */
import { DESTINATIONS, getDestination, cityName } from '../data/destinations.js';
import { getRoute, formatDuration } from '../data/routes.js';
import { getTickets } from '../services/storage.js';
import { createTrackingController } from '../services/tracking.js';
import { t, localized } from '../i18n.js';
import { navigate } from '../router.js';
import { icon, esc, toast } from '../components/ui.js';

const LEAFLET_JS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
const LEAFLET_CSS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';

function loadLeaflet() {
  if (window.L && window.L.map) return Promise.resolve(true);
  if (navigator.onLine === false) return Promise.resolve(false);
  return new Promise((resolve) => {
    let done = false;
    const finish = (value) => { if (!done) { done = true; resolve(value); } };
    if (!document.querySelector('link[data-leaflet]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet'; link.href = LEAFLET_CSS; link.dataset.leaflet = 'true';
      document.head.appendChild(link);
    }
    const script = document.createElement('script');
    script.src = LEAFLET_JS;
    script.onload = () => finish(Boolean(window.L && window.L.map));
    script.onerror = () => finish(false);
    document.head.appendChild(script);
    setTimeout(() => finish(Boolean(window.L && window.L.map)), 4500);
  });
}

export function render(params) {
  const ref = params.get('ref') || '';
  return `<section class="page-hero"><div class="container-wide">
    <div class="breadcrumb"><button data-go="home">${esc(t('nav.home'))}</button>${icon('chevronRight')}<span>${esc(t('nav.tracking'))}</span></div>
    <h1>${esc(t('tracking.title'))}</h1><p>${esc(t('tracking.subtitle'))}</p>
    <div class="row mt-4"><span class="badge warning">${icon('info')}${esc(t('common.demo'))}</span></div>
  </div></section>
  <section class="section-sm"><div class="container-wide map-layout">
    <div>
      <div class="map-frame" id="map-frame">
        <div id="map-canvas" style="width:100%;height:100%" role="img" aria-label="${esc(t('tracking.map'))}"></div>
        <svg id="fallback-map" class="map-fallback hidden" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-label="${esc(t('tracking.map'))}">
          <defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="currentColor" stroke-width="1" opacity=".14"/></pattern></defs>
          <rect width="800" height="500" fill="var(--surface-2)" color="var(--primary)"/><rect width="800" height="500" fill="url(#grid)" color="var(--primary)"/>
          <path d="M0 120Q160 80 300 160T620 130T800 190" fill="none" stroke="var(--accent)" stroke-width="10" opacity=".18"/>
          <path d="M120 0Q170 180 100 500M500 0Q460 200 620 500" fill="none" stroke="var(--border-strong)" stroke-width="16" opacity=".5"/>
          <path id="fallback-route" d="M110 390 L690 110" fill="none" stroke="var(--primary)" stroke-width="4" stroke-dasharray="10 8"/>
          <g id="fallback-from" transform="translate(110,390)"><circle r="16" fill="var(--primary)" stroke="#fff" stroke-width="4"/><text y="5" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">A</text></g>
          <g id="fallback-to" transform="translate(690,110)"><circle r="16" fill="var(--accent)" stroke="#fff" stroke-width="4"/><text y="5" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">B</text></g>
          <g id="fallback-bus" transform="translate(110,390)"><rect x="-20" y="-14" width="40" height="28" rx="9" fill="var(--primary)" stroke="#fff" stroke-width="3"/><circle cx="-9" cy="15" r="4" fill="#111"/><circle cx="9" cy="15" r="4" fill="#111"/></g>
        </svg>
      </div>
      <div class="map-controls">
        <button type="button" class="btn btn-outline btn-sm" id="zoom-in" aria-label="Zoom in">${icon('search')}+</button>
        <button type="button" class="btn btn-outline btn-sm" id="zoom-out" aria-label="Zoom out">${icon('search')}−</button>
        <span class="local-badge">${icon('mapPin')}<span id="map-source">${esc(t('tracking.map'))}</span></span>
      </div>
      <div class="sim-note mt-4">${icon('alert')}<span>${esc(t('tracking.notice'))}</span></div>
    </div>
    <aside class="panel">
      <div class="panel-head"><h2>${esc(t('tracking.details'))}</h2>${icon('route')}</div>
      <div class="form-field mb-4"><label for="track-ref">${esc(t('tracking.selectTicket'))}</label><select class="select" id="track-ref"><option value="">${esc(t('tracking.none'))}</option></select></div>
      <div class="form-grid">
        <label class="form-field"><span>${esc(t('search.from'))}</span><select class="select" id="track-from">${DESTINATIONS.map((c) => `<option value="${c.id}">${esc(localized(c, 'name'))}</option>`).join('')}</select></label>
        <label class="form-field"><span>${esc(t('search.to'))}</span><select class="select" id="track-to">${DESTINATIONS.map((c) => `<option value="${c.id}" ${c.id === 'dod' ? 'selected' : ''}>${esc(localized(c, 'name'))}</option>`).join('')}</select></label>
      </div>
      <div class="track-stats">
        <div class="track-stat"><small>${esc(t('tracking.status'))}</small><strong id="track-status">—</strong></div>
        <div class="track-stat"><small>${esc(t('tracking.progress'))}</small><strong id="track-percent">0%</strong></div>
        <div class="track-stat"><small>${esc(t('tracking.eta'))}</small><strong id="track-eta">—</strong></div>
        <div class="track-stat"><small>${esc(t('routes.distance'))}</small><strong id="track-distance">—</strong></div>
      </div>
      <div class="mb-3"><div class="row-between"><span class="field-label">${esc(t('tracking.progress'))}</span><span id="track-coords" class="hint">—</span></div>
        <input type="range" class="range" id="track-progress" min="0" max="100" value="0" aria-label="${esc(t('tracking.progress'))}"></div>
      <label class="form-field mb-4"><span>${esc(t('tracking.speed'))}</span><input type="range" class="range" id="track-speed" min="25" max="400" step="25" value="100"></label>
      <div class="map-controls">
        <button type="button" class="btn btn-primary btn-sm" id="track-start">${icon('play')}${esc(t('tracking.start'))}</button>
        <button type="button" class="btn btn-outline btn-sm" id="track-pause" disabled>${icon('pause-icon')}${esc(t('tracking.pause'))}</button>
        <button type="button" class="btn btn-outline btn-sm" id="track-reset">${icon('refresh')}${esc(t('tracking.reset'))}</button>
      </div>
      <div class="divider"></div>
      <div class="summary-row"><span>${esc(t('tracking.departure'))}</span><strong id="track-depart">—</strong></div>
      <div class="summary-row"><span>${esc(t('tracking.destination'))}</span><strong id="track-destination">—</strong></div>
      <div class="summary-row"><span>${esc(t('routes.duration'))}</span><strong id="track-duration">—</strong></div>
      <button type="button" class="btn btn-ghost btn-sm btn-block mt-4" data-go="tickets">${icon('ticket')}${esc(t('nav.tickets'))}</button>
    </aside>
  </div></section>`;
}

export async function mount(root, params) {
  const fromSelect = root.querySelector('#track-from');
  const toSelect = root.querySelector('#track-to');
  const statusEl = root.querySelector('#track-status');
  const percentEl = root.querySelector('#track-percent');
  const etaEl = root.querySelector('#track-eta');
  const distanceEl = root.querySelector('#track-distance');
  const coordsEl = root.querySelector('#track-coords');
  const range = root.querySelector('#track-progress');
  const speed = root.querySelector('#track-speed');
  const startBtn = root.querySelector('#track-start');
  const pauseBtn = root.querySelector('#track-pause');
  const resetBtn = root.querySelector('#track-reset');
  const refSelect = root.querySelector('#track-ref');
  let map = null;
  let routeLine = null;
  let fromMarker = null; let toMarker = null; let busMarker = null;
  let fallbackZoom = 1;
  let fallbackActive = false;
  let controller = null;

  function activateFallback() {
    if (fallbackActive) return;
    fallbackActive = true;
    if (map) { map.remove(); map = null; }
    routeLine = null; fromMarker = null; toMarker = null; busMarker = null;
    root.querySelector('#map-canvas').classList.add('hidden');
    root.querySelector('#fallback-map').classList.remove('hidden');
    root.querySelector('#map-source').textContent = t('tracking.map');
    fitRoute();
    if (controller) applyState(controller.getState());
  }

  const tickets = await getTickets();
  refSelect.innerHTML += tickets.map((ticket) => `<option value="${esc(ticket.reference)}">${esc(ticket.reference)} · ${esc(cityName(ticket.from))} → ${esc(cityName(ticket.to))}</option>`).join('');
  const initialRef = params.get('ref') || '';
  if (initialRef && tickets.some((t) => t.reference === initialRef)) {
    refSelect.value = initialRef;
    const ticket = tickets.find((t) => t.reference === initialRef);
    fromSelect.value = ticket.from; toSelect.value = ticket.to;
    root.querySelector('#track-depart').textContent = `${ticket.date} · ${ticket.depart}`;
  }

  const hasLeaflet = await loadLeaflet();
  if (hasLeaflet) {
    map = window.L.map('map-canvas', { zoomControl: true, scrollWheelZoom: true }).setView([-5.5, 35], 5);
    let failedTiles = 0;
    const tiles = window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap contributors'
    });
    tiles.on('tileerror', () => {
      failedTiles += 1;
      if (failedTiles >= 4) activateFallback();
    });
    tiles.addTo(map);
    root.querySelector('#map-source').textContent = 'OpenStreetMap · ' + t('common.demo');
  } else {
    activateFallback();
  }

  function fitRoute() {
    const from = getDestination(fromSelect.value); const to = getDestination(toSelect.value);
    const route = getRoute(fromSelect.value, toSelect.value);
    if (!from || !to) return;
    distanceEl.textContent = route ? `${route.km} km` : '—';
    root.querySelector('#track-destination').textContent = to.name;
    root.querySelector('#track-duration').textContent = route ? formatDuration(route.minutes) : '—';
    if (map) {
      if (routeLine) map.removeLayer(routeLine);
      if (fromMarker) map.removeLayer(fromMarker);
      if (toMarker) map.removeLayer(toMarker);
      if (busMarker) map.removeLayer(busMarker);
      const points = [[from.lat, from.lng], [to.lat, to.lng]];
      routeLine = window.L.polyline(points, { color: '#4f46e5', weight: 5, dashArray: '10 8' }).addTo(map);
      const fromName = localized(from, 'name'); const toName = localized(to, 'name');
      fromMarker = window.L.marker(points[0], { title: `${fromName} terminal` }).addTo(map).bindPopup(fromName);
      toMarker = window.L.marker(points[1], { title: `${toName} terminal` }).addTo(map).bindPopup(toName);
      busMarker = window.L.marker(points[0], {
        icon: window.L.divIcon({ className: 'map-bus-icon', html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="13" rx="3"/><path d="M3 11h18"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>', iconSize: [40, 40], iconAnchor: [20, 20] })
      }).addTo(map).bindPopup(t('tracking.title'));
      map.fitBounds([points[0], points[1]], { padding: [60, 60], maxZoom: 8 });
    } else {
      const svg = root.querySelector('#fallback-map');
      svg.querySelector('#fallback-route').setAttribute('d', 'M110 390 L690 110');
      svg.querySelector('#fallback-from').querySelector('text').textContent = localized(from, 'name').slice(0, 1);
      svg.querySelector('#fallback-to').querySelector('text').textContent = localized(to, 'name').slice(0, 1);
    }
  }

  function applyState(state) {
    statusEl.textContent = state.status === 'running' ? t('tracking.status') : state.status === 'paused' ? t('tracking.pause') : state.status === 'completed' ? t('common.done') : t('tracking.states.idle') || 'Not started';
    percentEl.textContent = `${state.percent}%`;
    etaEl.textContent = `${state.minutesLeft} min`;
    coordsEl.textContent = `${state.lat.toFixed(3)}, ${state.lng.toFixed(3)}`;
    if (document.activeElement !== range) range.value = String(state.percent);
    startBtn.innerHTML = `${icon('play')}${state.status === 'paused' ? t('tracking.resume') : t('tracking.start')}`;
    startBtn.disabled = state.status === 'running';
    pauseBtn.disabled = state.status !== 'running';
    if (map && busMarker) busMarker.setLatLng([state.lat, state.lng]);
    else {
      const bus = root.querySelector('#fallback-bus');
      if (bus) bus.setAttribute('transform', `translate(${110 + (690 - 110) * state.progress},${390 + (110 - 390) * state.progress})`);
    }
  }

  controller = createTrackingController({
    from: fromSelect.value, to: toSelect.value,
    onUpdate: applyState,
    onComplete: () => toast(t('common.done'), 'success')
  });
  fitRoute();
  applyState(controller.getState());

  startBtn.addEventListener('click', () => controller.start());
  pauseBtn.addEventListener('click', () => controller.pause());
  resetBtn.addEventListener('click', () => { controller.reset(); toast(t('tracking.reset'), 'info'); });
  range.addEventListener('input', () => controller.setProgress(Number(range.value) / 100));
  speed.addEventListener('input', () => controller.setSpeed(Number(speed.value) / 100));
  fromSelect.addEventListener('change', () => { if (fromSelect.value === toSelect.value) { toast(t('search.swap'), 'warning'); fromSelect.value = controller.getState().from; return; } controller.setRoute(fromSelect.value, toSelect.value); fitRoute(); });
  toSelect.addEventListener('change', () => { if (toSelect.value === fromSelect.value) { toast(t('search.swap'), 'warning'); toSelect.value = controller.getState().to; return; } controller.setRoute(fromSelect.value, toSelect.value); fitRoute(); });
  refSelect.addEventListener('change', () => {
    const ticket = tickets.find((t) => t.reference === refSelect.value);
    if (!ticket) return;
    fromSelect.value = ticket.from; toSelect.value = ticket.to;
    controller.setRoute(ticket.from, ticket.to); fitRoute();
    root.querySelector('#track-depart').textContent = `${ticket.date} · ${ticket.depart}`;
  });
  root.querySelector('#zoom-in').addEventListener('click', () => {
    if (map) map.zoomIn();
    else { fallbackZoom = Math.min(2, fallbackZoom + 0.15); root.querySelector('#fallback-map').style.transform = `scale(${fallbackZoom})`; }
  });
  root.querySelector('#zoom-out').addEventListener('click', () => {
    if (map) map.zoomOut();
    else { fallbackZoom = Math.max(0.7, fallbackZoom - 0.15); root.querySelector('#fallback-map').style.transform = `scale(${fallbackZoom})`; }
  });
  root.querySelectorAll('[data-go]').forEach((btn) => btn.addEventListener('click', () => navigate(`#/${btn.dataset.go}`)));

  return () => {
    controller.destroy();
    if (map) { map.remove(); map = null; }
  };
}
