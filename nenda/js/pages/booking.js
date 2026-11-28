/** Passenger details, validation and clearly-labelled payment simulation checkout. */
import { cityName, terminalLabel } from '../data/destinations.js';
import { getOperator, getCategory, formatTZS } from '../data/operators.js';
import { getRoute, formatDuration } from '../data/routes.js';
import { fareBreakdown, seatPrice } from '../data/buses.js';
import { tripFromQuery } from '../services/search.js';
import { createBooking, formatMoney } from '../services/booking.js';
import { getPreferences, getProfile } from '../services/storage.js';
import { t } from '../i18n.js';
import { navigate } from '../router.js';
import { icon, esc, emptyState, toast, confirmDialog, formatDate } from '../components/ui.js';

const PAYMENTS = [
  { id: 'mpesa', label: 'payment.mpesa', logo: 'M-PESA', color: '#d32f2f', icon: 'phone' },
  { id: 'airtel', label: 'payment.airtel', logo: 'AIRTEL', color: '#e11d48', icon: 'phone' },
  { id: 'mixx', label: 'payment.mixx', logo: 'MIXX', color: '#7c3aed', icon: 'wallet' },
  { id: 'halo', label: 'payment.halo', logo: 'HALO', color: '#0891b2', icon: 'wallet' },
  { id: 'cash', label: 'payment.cash', logo: 'CASH', color: '#475569', icon: 'shield' }
];

function queryState(params) {
  const found = tripFromQuery(params);
  const seats = (params.get('seats') || '').split(',').filter(Boolean);
  return { found, seats };
}

export function render(params) {
  const { found, seats } = queryState(params);
  if (!found || !seats.length) {
    return `<section class="section"><div class="container">${emptyState(t('results.empty'), t('results.emptyBody'), `<a class="btn btn-primary mt-4" href="#/search">${icon('search')}${esc(t('nav.search'))}</a>`)}</div></section>`;
  }
  const { trip } = found;
  const profile = getProfile();
  const prefs = getPreferences();
  const operator = getOperator(trip.operatorId);
  const showCash = prefs.cashAtTerminal;
  return `<section class="page-hero"><div class="container-wide">
    <div class="breadcrumb"><button data-go="seats">${esc(t('seats.title'))}</button>${icon('chevronRight')}<span>${esc(t('checkout.title'))}</span></div>
    <h1>${esc(t('checkout.title'))}</h1><p>${esc(t('checkout.subtitle'))}</p>
  </div></section>
  <section class="section-sm"><div class="container-wide booking-layout">
    <div>
      <form id="checkout-form" novalidate>
        <div class="panel mb-5">
          <div class="panel-head"><h2>${esc(t('checkout.title'))}</h2><span class="badge primary">${icon('users')}${seats.length}</span></div>
          <div class="grid" style="gap:16px">
            ${seats.map((seat, i) => `<div class="passenger-block" data-passenger-block="${i}">
              <h3>${esc(t('checkout.seat'))} ${esc(seat)} · ${formatMoney(seatPrice(trip, seat))}${i === 0 ? ' · ' + esc(t('ticket.passenger')) + ' 1' : ''}</h3>
              <div class="form-grid">
                <label class="form-field"><span>${esc(t('checkout.fullName'))} <span class="req">*</span></span>
                  <input class="input" name="name-${i}" autocomplete="name" value="${i === 0 ? esc(profile.name) : ''}" placeholder="Jina Kamili" required><span class="error-text" data-error="name-${i}"></span></label>
                <label class="form-field"><span>${esc(t('checkout.phone'))} <span class="req">*</span></span>
                  <input class="input" name="phone-${i}" inputmode="tel" autocomplete="tel" value="${i === 0 ? esc(profile.phone) : ''}" placeholder="0712 345 678" required><span class="hint">${esc(t('checkout.phoneHint'))}</span><span class="error-text" data-error="phone-${i}"></span></label>
                <label class="form-field"><span>${esc(t('checkout.email'))} <span class="req">*</span></span>
                  <input class="input" name="email-${i}" type="email" autocomplete="email" value="${i === 0 ? esc(profile.email) : ''}" placeholder="name@example.com" required><span class="error-text" data-error="email-${i}"></span></label>
                <label class="form-field"><span>${esc(t('checkout.gender'))}</span><select class="select" name="gender-${i}"><option value="">—</option><option value="male">${esc(t('checkout.gender.male'))}</option><option value="female">${esc(t('checkout.gender.female'))}</option><option value="other">${esc(t('checkout.gender.other'))}</option></select></label>
              </div>
            </div>`).join('')}
          </div>
        </div>
        <div class="panel mb-5">
          <div class="panel-head"><h2>${esc(t('checkout.payment'))}</h2><span class="badge warning">${icon('info')}${esc(t('common.demo'))}</span></div>
          <div class="sim-note mb-4">${icon('alert')}<span>${esc(t('payment.note'))}</span></div>
          <div class="payment-methods">
            ${PAYMENTS.filter((p) => p.id !== 'cash' || showCash).map((p, i) => `<button type="button" class="payment-method ${i === 0 ? 'active' : ''}" data-payment="${p.id}" aria-pressed="${i === 0}">
              <span class="payment-logo" style="background:${p.color}">${icon(p.icon)}</span><span><strong>${esc(t(p.label))}</strong><small>${esc(t('payment.mpesa.sub'))}</small></span>
            </button>`).join('')}
          </div>
        </div>
        <label class="checkbox mb-4" style="background:var(--surface);border:1px solid var(--border)"><input type="checkbox" id="terms"><span>${esc(t('checkout.terms'))}</span></label>
        <button type="submit" class="btn btn-primary btn-lg btn-block" id="confirm-btn">${icon('shieldCheck')}${esc(t('checkout.review'))}</button>
      </form>
    </div>
    <aside class="panel summary-card">
      <div class="panel-head"><h2>${esc(t('seats.summary'))}</h2>${icon('ticket')}</div>
      <div class="summary-row"><span>${esc(t('ticket.operator'))}</span><strong>${esc(localizedOperator(operator))}</strong></div>
      <div class="summary-row"><span>${esc(t('ticket.category'))}</span><strong>${esc(t('ticket.bus'))} ${esc(trip.busNumber)}</strong></div>
      <div class="summary-row"><span>${esc(t('ticket.seats'))}</span><strong>${esc(seats.join(', '))}</strong></div>
      <div class="summary-row"><span>${esc(t('search.depart'))}</span><strong>${esc(formatDate(trip.date))}</strong></div>
      <div class="summary-row"><span>${esc(t('ticket.duration'))}</span><strong>${esc(trip.depart)} – ${esc(trip.arrive)} · ${formatDuration(trip.duration)}</strong></div>
      <div class="summary-row"><span>${esc(t('ticket.departureTerminal'))}</span><strong>${esc(terminalLabel(params.get('tf') || ''))}</strong></div>
      <div class="summary-row"><span>${esc(t('ticket.destinationTerminal'))}</span><strong>${esc(terminalLabel(params.get('tt') || ''))}</strong></div>
      <div class="divider"></div>
      <div class="summary-row"><span>${esc(t('seats.fare'))}</span><strong id="checkout-fare">—</strong></div>
      <div class="summary-row"><span>${esc(t('seats.fee'))}</span><strong id="checkout-fee">—</strong></div>
      <div class="summary-row summary-total"><span>${esc(t('seats.total'))}</span><strong id="checkout-total">—</strong></div>
      <div class="local-badge mt-4">${icon('lock')}${esc(t('common.local'))}</div>
    </aside>
  </div></section>`;
}

function localizedOperator(op) {
  return getPreferences().language === 'sw' ? (op.nameSw || op.name) : op.name;
}

function validPhone(value) {
  const digits = String(value).replace(/[\s\-()]/g, '');
  return /^(?:\+255|255|0)[1-9]\d{8}$/.test(digits);
}

function setError(root, key, message) {
  const el = root.querySelector(`[data-error="${key}"]`);
  const input = root.querySelector(`[name="${key}"]`);
  if (el) el.textContent = message;
  input?.classList.toggle('invalid', Boolean(message));
}

export function mount(root, params) {
  const { found, seats } = queryState(params);
  if (!found || !seats.length) return null;
  const { trip, from, to } = found;
  const breakdown = fareBreakdown(trip, seats);
  root.querySelector('#checkout-fare').textContent = formatTZS(breakdown.fare);
  root.querySelector('#checkout-fee').textContent = formatTZS(breakdown.fee);
  root.querySelector('#checkout-total').textContent = formatTZS(breakdown.total);
  let paymentMethod = 'mpesa';

  root.querySelectorAll('[data-payment]').forEach((btn) => btn.addEventListener('click', () => {
    paymentMethod = btn.dataset.payment;
    root.querySelectorAll('[data-payment]').forEach((b) => {
      const active = b === btn;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
  }));
  root.querySelectorAll('[data-go]').forEach((btn) => btn.addEventListener('click', () => navigate(`#/seats?bus=${trip.id}&from=${from}&to=${to}&date=${trip.date}&passengers=${seats.length}&seats=${seats.join(',')}`)));

  const form = root.querySelector('#checkout-form');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    let valid = true;
    const passengers = [];
    seats.forEach((seat, i) => {
      const name = form.elements[`name-${i}`].value.trim();
      const phone = form.elements[`phone-${i}`].value.trim();
      const email = form.elements[`email-${i}`].value.trim();
      const gender = form.elements[`gender-${i}`].value;
      setError(root, `name-${i}`, name.length < 2 ? t('checkout.invalid') : '');
      setError(root, `phone-${i}`, validPhone(phone) ? '' : t('checkout.phoneHint'));
      setError(root, `email-${i}`, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : t('checkout.invalid'));
      if (name.length < 2 || !validPhone(phone) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) valid = false;
      passengers.push({ name, phone, email, gender, seat });
    });
    if (!root.querySelector('#terms').checked) {
      toast(t('checkout.terms'), 'warning');
      valid = false;
    }
    if (!valid) { toast(t('checkout.invalid'), 'error'); form.querySelector('.invalid')?.focus(); return; }

    const ok = await confirmDialog({
      title: t('checkout.confirmTitle'), message: t('checkout.confirmBody'),
      confirmLabel: t('common.confirm'), cancelLabel: t('common.cancel')
    });
    if (!ok) return;
    const button = root.querySelector('#confirm-btn');
    button.disabled = true;
    button.innerHTML = `<span class="loading-spinner"></span>${esc(t('common.loading'))}…`;
    try {
      const ticket = await createBooking({
        trip, seats, passengers,
        terminalFrom: params.get('tf') || '', terminalTo: params.get('tt') || '',
        paymentMethod
      });
      toast(t('toast.bookingCreated'), 'success');
      navigate(`#/ticket?ref=${ticket.reference}`);
    } catch (error) {
      console.error(error);
      toast(t('toast.error'), 'error');
      button.disabled = false;
      button.innerHTML = `${icon('shieldCheck')}${esc(t('checkout.review'))}`;
    }
  });
}
