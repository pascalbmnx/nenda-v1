/** Reusable UI primitives: SVG icons, illustrations, dialogs, toasts and helpers. */
import { t } from '../i18n.js';

export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const P = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.5 20v-6h5v6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  ticket: '<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-3a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 3"/>',
  route: '<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19h3a4 4 0 0 0 0-8h1a4 4 0 0 0 4-4"/><path d="m15 9 2-2 2 2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 19c0-3.5 2.9-5.5 6.5-5.5s6.5 2 6.5 5.5"/><path d="M16 5.5a3.5 3.5 0 0 1 0 6.8"/><path d="M17 14c2.7.4 4.5 2.2 4.5 5"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 0 1 5 1c0 1.8-2.5 2-2.5 4"/><circle cx="12" cy="17.5" r="1" fill="currentColor" stroke="none"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.4 3.8 5.4 3.8 9S14.5 18.6 12 21c-2.5-2.4-3.8-5.4-3.8-9S9.5 5.4 12 3z"/>',
  chevronDown: '<path d="m5 9 7 7 7-7"/>',
  chevronRight: '<path d="m9 5 7 7-7 7"/>',
  chevronLeft: '<path d="m15 5-7 7 7 7"/>',
  swap: '<path d="M4 8h15m0 0-4-4m4 4-4 4"/><path d="M20 16H5m0 0 4-4m-4 4 4 4"/>',
  arrowRight: '<path d="M4 12h16m0 0-6-6m6 6-6 6"/>',
  arrowLeft: '<path d="M20 12H4m0 0 6-6m-6 6 6 6"/>',
  mapPin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4M17 3v4M3 10h18"/>',
  bus: '<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 10h16M8 18v2M16 18v2"/><circle cx="8" cy="14.5" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="14.5" r="1" fill="currentColor" stroke="none"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  star: '<path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.7l6.2-.9z"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.7 2.7L16 9"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
  download: '<path d="M12 3v12m0 0 4-4m-4 4-4-4"/><path d="M4 18v2h16v-2"/>',
  print: '<path d="M7 8V3h10v5"/><rect x="3" y="8" width="18" height="9" rx="2"/><path d="M7 14h10v7H7z"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.3 10.8 7.4-4.3M8.3 13.2l7.4 4.3"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/><path d="M10 11v6M14 11v6"/>',
  edit: '<path d="M4 20h4l11-11-4-4L4 16z"/><path d="m14 6 4 4"/>',
  shield: '<path d="M12 3 5 6v6c0 4.5 3 7.6 7 9 4-1.4 7-4.5 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
  shieldCheck: '<path d="M12 3 5 6v6c0 4.5 3 7.6 7 9 4-1.4 7-4.5 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r="1" fill="currentColor" stroke="none"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 9v5"/><circle cx="12" cy="17" r="1" fill="currentColor" stroke="none"/>',
  wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1" fill="currentColor" stroke="none"/>',
  snow: '<path d="M12 2v20M4 7l16 10M20 7 4 17"/><path d="m9 5 3 2 3-2M9 19l3-2 3 2"/>',
  bolt: '<path d="M13 2 5 13h6l-1 9 9-12h-6z"/>',
  drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  cup: '<path d="M4 8h13v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h2a2 2 0 0 1 0 4h-2M6 3v2M10 3v2M14 3v2"/>',
  door: '<path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17"/><path d="M4 21h16M14 12h1"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>',
  'pause-icon': '<circle cx="12" cy="12" r="9"/><path d="M9 8v8M15 8v8"/>',
  heart: '<path d="M12 20S4 15 4 9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15 12 20 12 20z"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M16 15h2"/>',
  phone: '<path d="M6 3h4l2 5-2.5 1.5a12 12 0 0 0 5 5L16 12l5 2v4a3 3 0 0 1-3 3A16 16 0 0 1 3 6a3 3 0 0 1 3-3z"/>',
  id: '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.5-1.5 1.7-2.2 3-2.2s2.5.7 3 2.2M14 10h4M14 14h4"/>',
  cloud: '<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1 .5 9z"/>',
  bag: '<rect x="4" y="8" width="16" height="13" rx="2"/><path d="M9 8V5a3 3 0 0 1 6 0v3"/>',
  mountain: '<path d="m2 19 7-12 4 6 2-3 7 9z"/><path d="m7 11 2 2 2-2"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15 9-2 5-4 2 2-5z"/>',
  sunrise: '<path d="M3 18h18M6 21h12M12 4v3M5 8l2 2M19 8l-2 2"/><path d="M7 18a5 5 0 0 1 10 0"/>',
  steps: '<path d="M4 20h5v-4H5zM10 16h5v-4h-4zM16 12h4V8h-4z"/>',
  giraffe: '<path d="M7 21v-7l3-2V7a3 3 0 0 1 6 0v6l3 2v7"/><path d="M10 7h6M14 4v3M8 21h3M15 21h3"/>',
  wave: '<path d="M2 9c2.5-3 5-3 7.5 0S15 12 17.5 9 22 6 23 8"/><path d="M2 15c2.5-3 5-3 7.5 0S15 18 17.5 15 22 12 23 14"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  sparkle: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16v4M17 18h4"/>',
  pin: '<path d="M12 17v5M8 3h8l-1 6 3 4v2H6v-2l3-4z"/>',
  flag: '<path d="M5 21V4h14l-3 4 3 4H5"/>',
  eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/>',
  infoCircle: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.5" r="1" fill="currentColor" stroke="none"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14-5L4 8"/><path d="M4 4v4h4M4 13a8 8 0 0 0 14 5l2-2"/><path d="M20 20v-4h-4"/>',
  seat: '<path d="M6 4v10a3 3 0 0 0 3 3h9"/><path d="M18 17v3H8a4 4 0 0 1-4-4V9a2 2 0 0 1 4 0v4"/><path d="M18 20h3"/>',
  'shield-check': '<path d="M12 3 5 6v6c0 4.5 3 7.6 7 9 4-1.4 7-4.5 7-9V6z"/><path d="m9 12 2 2 4-4"/>'
};

export function icon(name, className = '', title = '') {
  const path = P[name] || P.info;
  return `<span class="icon ${esc(className)}"${title ? ` role="img" aria-label="${esc(title)}"` : ' aria-hidden="true"'}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${path}</svg></span>`;
}

export function iconSvg(name, size = 24) {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.info}</svg>`;
}

/* ---------------- Bus & destination artwork ---------------- */

export function busArtwork(operator = {}, options = {}) {
  const color = operator.color || '#4338ca';
  const color2 = operator.color2 || '#6366f1';
  const id = `bus-${Math.random().toString(36).slice(2, 8)}`;
  const hero = options.hero === true;
  const wheelClass = hero ? ' class="wheel"' : '';
  return `<svg viewBox="0 0 460 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(operator.name || 'Bus')} coach illustration">
    <defs>
      <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color2}"/><stop offset="1" stop-color="${color}"/></linearGradient>
      <linearGradient id="${id}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e0f2fe"/><stop offset="1" stop-color="#93c5fd"/></linearGradient>
    </defs>
    <ellipse cx="230" cy="155" rx="185" ry="12" fill="rgba(0,0,0,.18)"/>
    <path d="M52 128V54c0-15 12-27 27-27h263c18 0 33 12 36 29l8 57v15c0 9-7 16-16 16H68c-9 0-16-7-16-16z" fill="url(#${id})"/>
    <path d="M60 74c3-16 15-28 31-28h198v42H60z" fill="url(#${id}w)" opacity=".95"/>
    <path d="M303 46h39c14 0 26 10 29 24l4 22h-72z" fill="url(#${id}w)" opacity=".95"/>
    <path d="M60 74h272" stroke="#ffffff" stroke-width="3" opacity=".6"/>
    <path d="M190 46v42M299 46v42" stroke="${color}" stroke-width="6" opacity=".85"/>
    <rect x="58" y="92" width="316" height="11" rx="5" fill="#ffffff" opacity=".9"/>
    <circle cx="95" cy="118" r="3" fill="#fde68a"/><circle cx="112" cy="118" r="3" fill="#fde68a"/>
    <path d="M374 92h10v10h-10z" fill="#fff" opacity=".9"/>
    <g${wheelClass}><circle cx="124" cy="139" r="25" fill="#111827"/><circle cx="124" cy="139" r="12" fill="#cbd5e1"/><circle cx="124" cy="139" r="4" fill="#fff"/></g>
    <g${wheelClass}><circle cx="334" cy="139" r="25" fill="#111827"/><circle cx="334" cy="139" r="12" fill="#cbd5e1"/><circle cx="334" cy="139" r="4" fill="#fff"/></g>
    <path d="M28 132h26v-8H28z" fill="#f8fafc" opacity=".65"/>
  </svg>`;
}

export function destinationArt(city, options = {}) {
  const [a, b, c] = city.palette || ['#4338ca', '#818cf8', '#fde68a'];
  const uid = `art-${city.id}-${Math.random().toString(36).slice(2, 6)}`;
  const variant = city.id.charCodeAt(0) % 3;
  const scenery = variant === 0
    ? `<path d="M0 104c28-34 52-15 76-38s44 34 70 8 48 24 74-2 70 30 100 6v52H0z" fill="${b}" opacity=".55"/>`
    : variant === 1
      ? `<path d="m0 118 38-48 28 30 36-54 42 64 34-38 42 46v32H0z" fill="${b}" opacity=".55"/>`
      : `<path d="M0 116c22-22 44-22 66 0s44 22 66 0 44-22 66 0 44 22 72 0v24H0z" fill="${b}" opacity=".55"/>`;
  const buildings = city.hub
    ? `<g fill="#ffffff" opacity=".65"><rect x="20" y="70" width="18" height="56" rx="2"/><rect x="45" y="84" width="14" height="42" rx="2"/><rect x="240" y="62" width="20" height="64" rx="2"/><rect x="270" y="88" width="14" height="38" rx="2"/></g>`
    : `<g fill="#ffffff" opacity=".5"><path d="M28 104h44v22H28z"/><path d="M248 96h36v30h-36z"/></g>`;
  return `<svg class="dest-art-svg" viewBox="0 0 300 130" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(city.name)} illustration">
    <defs><linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
    <rect width="300" height="130" fill="url(#${uid})"/>
    <circle cx="234" cy="30" r="17" fill="${c}" opacity=".9"/>
    <path d="M0 88c40-16 72 8 108-8s70 6 104-10 60 12 88 4v56H0z" fill="#ffffff" opacity=".14"/>
    ${scenery}${buildings}
    <path d="M112 130c14-26 24-32 38-32s24 6 38 32" fill="#ffffff" opacity=".38"/>
    <path d="M0 126h300" stroke="#ffffff" stroke-width="2" opacity=".4"/>
  </svg>`;
}

/* ---------------- Toast ---------------- */

export function toast(message, type = 'info', title = '') {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const icons = { success: 'checkCircle', error: 'alert', warning: 'alert', info: 'info' };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.setAttribute('role', type === 'error' ? 'alert' : 'status');
  el.innerHTML = `${icon(icons[type] || 'info')}<div><strong>${esc(title || (type === 'success' ? t('common.done') : t('common.demo')))}</strong><span>${esc(message)}</span></div><button type="button" aria-label="${esc(t('common.close'))}">${icon('x')}</button>`;
  const remove = () => {
    el.classList.add('leaving');
    setTimeout(() => el.remove(), 220);
  };
  el.querySelector('button').addEventListener('click', remove);
  root.appendChild(el);
  setTimeout(remove, 4200);
  return el;
}

export function announce(message) {
  const region = document.getElementById('live-region');
  if (region) region.textContent = message;
}

/* ---------------- Modals ---------------- */

let activeModal = null;

export function openModal({ title = '', body = '', foot = '', size = '', onClose = null, closeOnBackdrop = true } = {}) {
  closeModal(true);
  const root = document.getElementById('overlay-root');
  if (!root) return null;
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `<div class="modal ${size}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <div class="modal-head"><h2>${esc(title)}</h2><button type="button" class="modal-close" aria-label="${esc(t('common.close'))}">${icon('x')}</button></div>
    <div class="modal-body">${body}</div>${foot ? `<div class="modal-foot">${foot}</div>` : ''}
  </div>`;
  const close = (silent = false) => {
    if (activeModal !== controls) return;
    if (controls.removeKey) controls.removeKey();
    backdrop.remove();
    document.body.classList.remove('no-scroll');
    activeModal = null;
    if (!silent && typeof onClose === 'function') onClose();
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  };
  const controls = { close, element: backdrop.querySelector('.modal'), backdrop };
  const lastFocus = document.activeElement;
  backdrop.querySelector('.modal-close').addEventListener('click', () => close());
  controls.element.querySelectorAll('[data-close]').forEach((btn) => btn.addEventListener('click', () => close(true)));
  if (closeOnBackdrop) backdrop.addEventListener('click', (event) => { if (event.target === backdrop) close(); });
  const onKey = (event) => {
    if (event.key === 'Escape') { close(); document.removeEventListener('keydown', onKey); }
    if (event.key === 'Tab') trapFocus(event, controls.element);
  };
  controls.removeKey = () => document.removeEventListener('keydown', onKey);
  document.addEventListener('keydown', onKey);
  root.appendChild(backdrop);
  document.body.classList.add('no-scroll');
  activeModal = controls;
  const first = controls.element.querySelector('input, button, select, textarea, [tabindex="0"]');
  if (first) setTimeout(() => first.focus(), 40);
  return controls;
}

export function closeModal(silent = false) {
  if (!activeModal) return;
  const modal = activeModal;
  if (modal.removeKey) modal.removeKey();
  const parent = modal.backdrop;
  if (parent) parent.remove();
  document.body.classList.remove('no-scroll');
  activeModal = null;
  if (!silent && parent && parent.dataset.onclose) { /* handled by caller */ }
}

function trapFocus(event, container) {
  const focusables = [...container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]')].filter((el) => el.offsetParent !== null);
  if (!focusables.length) return;
  const first = focusables[0]; const last = focusables[focusables.length - 1];
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
}

export function confirmDialog({ title = '', message = '', confirmLabel = '', cancelLabel = '', danger = false } = {}) {
  return new Promise((resolve) => {
    const modal = openModal({
      title: title || t('common.confirm'),
      size: 'small',
      body: `<p class="text-soft">${esc(message)}</p>`,
      foot: `<button type="button" class="btn btn-outline" data-act="cancel">${esc(cancelLabel || t('common.cancel'))}</button>
             <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-act="confirm">${esc(confirmLabel || t('common.confirm'))}</button>`,
      onClose: () => resolve(false)
    });
    if (!modal) return resolve(false);
    modal.element.querySelector('[data-act="cancel"]').addEventListener('click', () => { modal.removeKey?.(); modal.close(true); resolve(false); });
    modal.element.querySelector('[data-act="confirm"]').addEventListener('click', () => { modal.removeKey?.(); modal.close(true); resolve(true); });
  });
}

/* ---------------- Formatting & helpers ---------------- */

export function formatDate(dateStr, options = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!dateStr) return '—';
  const date = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-TZ', options);
}

export function todayISO(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function skeletonCards(count = 3) {
  return Array.from({ length: count }, () => `<div class="skeleton-card"><div class="skeleton" style="height:100%"></div><div><div class="skeleton skeleton-line" style="width:45%"></div><div class="skeleton skeleton-line" style="width:80%;height:20px"></div><div class="skeleton skeleton-line" style="width:60%"></div><div class="skeleton skeleton-line" style="width:90%"></div><div class="skeleton skeleton-line" style="width:35%;height:28px"></div></div></div>`).join('');
}

export function revealOnScroll(root = document) {
  const elements = root.querySelectorAll('.reveal:not(.revealed)');
  if (!elements.length) return;
  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('revealed'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('revealed'); observer.unobserve(entry.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px' });
  elements.forEach((el) => observer.observe(el));
}

export function startCountdown(element, isoDate, time = '00:00', onDone = null) {
  if (!element) return () => {};
  const target = new Date(`${isoDate}T${time}:00`).getTime();
  let stopped = false;
  const render = () => {
    if (stopped) return;
    const diff = target - Date.now();
    if (diff <= 0) {
      element.innerHTML = `<div class="countdown-unit"><strong>00</strong><small>${t('common.done')}</small></div>`;
      stopped = true;
      if (onDone) onDone();
      return;
    }
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    element.innerHTML = [
      [days, 'days'], [hours, 'hrs'], [minutes, 'min'], [seconds, 'sec']
    ].map(([value, label]) => `<div class="countdown-unit"><strong>${String(value).padStart(2, '0')}</strong><small>${label}</small></div>`).join('');
  };
  render();
  const interval = setInterval(render, 1000);
  return () => { stopped = true; clearInterval(interval); };
}

export async function shareSummary(text, title = 'NENDA') {
  try {
    if (navigator.share) {
      await navigator.share({ title, text });
      return 'shared';
    }
  } catch (error) {
    if (error && error.name === 'AbortError') return 'aborted';
  }
  try {
    await navigator.clipboard.writeText(text);
    toast(t('common.copied'), 'success');
    return 'clipboard';
  } catch (error) {
    openModal({
      title: title || t('ticket.share'),
      size: 'small',
      body: `<label class="form-field"><span class="field-label">${esc(t('ticket.share'))}</span><textarea class="textarea" rows="5" readonly>${esc(text)}</textarea></label>`,
      foot: `<button type="button" class="btn btn-primary" data-copy>${esc(t('common.copy'))}</button>`
    });
    document.querySelector('[data-copy]')?.addEventListener('click', (event) => {
      const area = event.currentTarget.closest('.modal').querySelector('textarea');
      area.select();
      document.execCommand('copy');
      toast(t('common.copied'), 'success');
    });
    return 'manual';
  }
}

export function emptyState(message, body, actionHtml = '') {
  return `<div class="empty-state"><div class="empty-icon">${icon('bus')}</div><h3>${esc(message)}</h3><p>${esc(body)}</p>${actionHtml}</div>`;
}
