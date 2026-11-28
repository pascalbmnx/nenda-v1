/** Customer dashboard: profile, preferences, local records and smart suggestions. */
import { DESTINATIONS, cityName } from '../data/destinations.js';
import { CHECKLIST_ITEMS, NOTIFICATION_SEEDS } from '../data/content.js';
import { getOperator, formatTZS } from '../data/operators.js';
import { ticketGroups } from '../services/booking.js';
import {
  getProfile, saveProfile, getPreferences, savePreferences, getTickets, getRecentSearches,
  clearRecentSearches, getChecklist, setChecklistItem, getSavedDestinations,
  clearAllBookings, exportLocalData, deleteTicket, pushNotification, getNotifications
} from '../services/storage.js';
import { t, language, localized } from '../i18n.js';
import { navigate } from '../router.js';
import { icon, esc, emptyState, toast, confirmDialog, formatDate } from '../components/ui.js';
import { notificationList, bindNotificationList } from '../components/notifications.js';

const TABS = [
  ['upcoming', 'profile.upcoming'], ['recentBookings', 'profile.recentBookings'],
  ['activeTickets', 'profile.activeTickets'], ['completedTrips', 'profile.completedTrips'],
  ['cancelledTickets', 'profile.cancelledTickets']
];

export async function render() {
  const profile = getProfile();
  const prefs = getPreferences();
  const tickets = await getTickets();
  const groups = ticketGroups(tickets);
  const saved = getSavedDestinations();
  const recent = getRecentSearches(5);
  const checklist = getChecklist();
  if (!getNotifications().length) NOTIFICATION_SEEDS.forEach((n) => pushNotification(n));

  return `<section class="section-sm"><div class="container-wide">
    <div class="dashboard-head">
      <div><span class="eyebrow">${esc(t('nav.dashboard'))}</span><h1 class="mt-2">${esc(t('profile.title'))}${profile.name ? `, ${esc(profile.name.split(' ')[0])}` : ''}</h1><p>${esc(t('profile.subtitle'))}</p></div>
      <span class="badge warning">${icon('lock')}${esc(t('common.local'))}</span>
    </div>
    <div class="dash-stat-grid">
      ${[
        ['ticket', groups.upcoming.length, 'profile.upcoming'],
        ['route', groups.active.length, 'profile.activeTickets'],
        ['checkCircle', groups.completed.length, 'profile.completedTrips'],
        ['heart', saved.length, 'profile.saved']
      ].map(([ic, value, label]) => `<div class="dash-stat">${icon(ic)}<strong>${value}</strong><span>${esc(t(label))}</span></div>`).join('')}
    </div>
    <div class="grid" style="grid-template-columns:minmax(0,1.2fr) minmax(300px,.8fr);align-items:start">
      <div>
        <div class="panel mb-5">
          <div class="panel-head"><h2>${esc(t('nav.tickets'))}</h2><a class="btn btn-outline btn-sm" href="#/tickets">${esc(t('home.viewAll'))}</a></div>
          <div class="tabs">${TABS.map(([id, label], i) => `<button type="button" class="tab ${i === 0 ? 'active' : ''}" data-dash-tab="${id}">${esc(t(label))}</button>`).join('')}</div>
          <div id="dash-tickets">${dashTickets(groups.upcoming)}</div>
        </div>
        <div class="panel mb-5">
          <div class="panel-head"><h2>${esc(t('profile.personal'))}</h2>${icon('user')}</div>
          <form id="profile-form" class="form-grid" novalidate>
            <label class="form-field"><span>${esc(t('profile.name'))}</span><input class="input" name="name" value="${esc(profile.name)}" placeholder="Jina Kamili"></label>
            <label class="form-field"><span>${esc(t('profile.phone'))}</span><input class="input" name="phone" value="${esc(profile.phone)}" placeholder="0712 345 678"></label>
            <label class="form-field"><span>${esc(t('profile.email'))}</span><input class="input" name="email" type="email" value="${esc(profile.email)}" placeholder="name@example.com"></label>
            <label class="form-field"><span>${esc(t('profile.city'))}</span><select class="select" name="city">${DESTINATIONS.map((c) => `<option value="${c.id}" ${profile.city === c.id ? 'selected' : ''}>${esc(localized(c, 'name'))}</option>`).join('')}</select></label>
            <div class="form-field full"><button type="submit" class="btn btn-primary">${icon('check')}${esc(t('common.save'))}</button></div>
          </form>
        </div>
        <div class="panel mb-5">
          <div class="panel-head"><h2>${esc(t('profile.checklist'))}</h2>${icon('bag')}</div>
          <div class="checklist">${CHECKLIST_ITEMS.map((item) => `<label class="check-item ${checklist[item.id] ? 'done' : ''}"><input type="checkbox" data-check="${item.id}" ${checklist[item.id] ? 'checked' : ''}><span>${esc(localized(item, 'label'))}</span></label>`).join('')}</div>
        </div>
      </div>
      <div>
        <div class="panel mb-5">
          <div class="panel-head"><h2>${esc(t('profile.preferences'))}</h2>${icon('sliders')}</div>
          <div class="summary-row"><span>${esc(t('profile.theme'))}</span><span class="segmented"><button type="button" data-theme-set="light" class="${prefs.theme === 'light' ? 'active' : ''}">${esc(t('profile.light'))}</button><button type="button" data-theme-set="dark" class="${prefs.theme === 'dark' ? 'active' : ''}">${esc(t('profile.dark'))}</button></span></div>
          <div class="summary-row"><span>${esc(t('profile.language'))}</span><span class="segmented"><button type="button" data-lang-set="en" class="${language() === 'en' ? 'active' : ''}">English</button><button type="button" data-lang-set="sw" class="${language() === 'sw' ? 'active' : ''}">Kiswahili</button></span></div>
          <div class="divider"></div>
          <label class="checkbox"><input type="checkbox" data-pref="notifyJourney" ${prefs.notifyJourney ? 'checked' : ''}><span>${esc(t('profile.journeyNotices'))}</span></label>
          <label class="checkbox"><input type="checkbox" data-pref="notifyPromotions" ${prefs.notifyPromotions ? 'checked' : ''}><span>${esc(t('profile.promotions'))}</span></label>
          <label class="checkbox"><input type="checkbox" data-pref="cashAtTerminal" ${prefs.cashAtTerminal ? 'checked' : ''}><span>${esc(t('profile.cash'))}</span></label>
          <label class="checkbox"><input type="checkbox" data-pref="reducedMotion" ${prefs.reducedMotion ? 'checked' : ''}><span>${esc(t('profile.motion'))}</span></label>
        </div>
        <div class="panel mb-5">
          <div class="panel-head"><h2>${esc(t('profile.smart'))}</h2>${icon('sparkle')}</div>
          <p class="hint mb-3">${esc(t('profile.smartSub'))}</p>
          <div class="row wrap gap-2">${recent.length ? recent.map((r) => `<button type="button" class="recent-chip" data-smart="${r.to}">${esc(cityName(r.from))} → ${esc(cityName(r.to))}</button>`).join('') : `<span class="hint">${esc(t('profile.empty'))}</span>`}</div>
          <div class="divider"></div>
          <div class="row-between"><strong style="font-size:.86rem">${esc(t('profile.recent'))}</strong>${recent.length ? `<button type="button" class="btn btn-ghost btn-sm" id="clear-recent">${esc(t('common.clear'))}</button>` : ''}</div>
        </div>
        <div class="panel mb-5">
          <div class="panel-head"><h2>${esc(t('nav.notifications'))}</h2>${icon('bell')}</div>
          <div id="dash-notifications">${notificationList(4)}</div>
        </div>
        <div class="panel">
          <div class="panel-head"><h2>${esc(t('profile.data'))}</h2>${icon('download')}</div>
          <button type="button" class="btn btn-outline btn-sm btn-block mb-3" id="export-data">${icon('download')}${esc(t('profile.export'))}</button>
          <button type="button" class="btn btn-danger btn-sm btn-block" id="clear-bookings">${icon('trash')}${esc(t('profile.clearBookings'))}</button>
          <p class="hint mt-3">${esc(t('seats.note'))}</p>
        </div>
      </div>
    </div>
  </div></section>`;
}

function dashTickets(list) {
  if (!list.length) return emptyState(t('profile.empty'), t('tickets.emptyBody'));
  return `<div class="ticket-list mt-4">${list.slice(0, 5).map((ticket) => {
    const op = getOperator(ticket.operatorId);
    return `<div class="ticket-row"><span class="badge primary">${icon('ticket')}${esc(ticket.reference)}</span>
      <div class="route-mini"><strong>${esc(cityName(ticket.from))} → ${esc(cityName(ticket.to))}</strong><small>${esc(formatDate(ticket.date))} · ${esc(language() === 'sw' ? (op.nameSw || op.name) : op.name)} · ${esc(ticket.seats.join(', '))}</small></div>
      <strong>${formatTZS(ticket.total)}</strong>
      <button type="button" class="btn btn-outline btn-sm" data-view-ticket="${esc(ticket.reference)}">${esc(t('common.view'))}</button></div>`;
  }).join('')}</div>`;
}

export function mount(root) {
  const form = root.querySelector('#profile-form');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) { toast(t('checkout.invalid'), 'error'); return; }
    if (data.phone && !/^(?:\+255|255|0)[1-9]\d{8}$/.test(data.phone.replace(/[\s\-()]/g, ''))) { toast(t('checkout.phoneHint'), 'error'); return; }
    saveProfile(data);
    toast(t('toast.saved'), 'success');
    import('../components/navbar.js').then((m) => m.renderNavbar());
  });
  root.querySelectorAll('[data-theme-set]').forEach((btn) => btn.addEventListener('click', () => {
    savePreferences({ theme: btn.dataset.themeSet });
    document.documentElement.setAttribute('data-theme', btn.dataset.themeSet);
    import('../components/navbar.js').then((m) => { m.renderNavbar(); m.renderFooter(); });
    toast(t('toast.theme'), 'success');
    root.querySelectorAll('[data-theme-set]').forEach((b) => b.classList.toggle('active', b === btn));
  }));
  root.querySelectorAll('[data-lang-set]').forEach((btn) => btn.addEventListener('click', async () => {
    const { setLanguage } = await import('../i18n.js');
    setLanguage(btn.dataset.langSet);
    const navbar = await import('../components/navbar.js');
    navbar.renderNavbar();
    navbar.renderBottomNav();
    navbar.renderFooter();
    const { rerender } = await import('../router.js');
    rerender();
    toast(t('toast.language'), 'success');
  }));
  root.querySelectorAll('[data-pref]').forEach((input) => input.addEventListener('change', () => {
    savePreferences({ [input.dataset.pref]: input.checked });
    if (input.dataset.pref === 'reducedMotion') document.documentElement.setAttribute('data-reduced-motion', String(input.checked));
    toast(t('toast.saved'), 'success');
  }));
  root.querySelectorAll('[data-check]').forEach((input) => input.addEventListener('change', () => {
    setChecklistItem(input.dataset.check, input.checked);
    input.closest('.check-item').classList.toggle('done', input.checked);
  }));
  root.querySelectorAll('[data-smart]').forEach((btn) => btn.addEventListener('click', () => navigate(`#/search?from=dar&to=${btn.dataset.smart}`)));
  root.querySelector('#clear-recent')?.addEventListener('click', () => { clearRecentSearches(); toast(t('common.clear'), 'success'); import('../router.js').then((m) => m.rerender()); });
  bindNotificationList(root, (path) => navigate(path));
  root.querySelector('#export-data').addEventListener('click', async () => {
    const data = { ...exportLocalData(), tickets: await getTickets() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `nenda-local-data-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast(t('toast.saved'), 'success');
  });
  root.querySelector('#clear-bookings').addEventListener('click', async () => {
    const ok = await confirmDialog({ title: t('profile.clearBookings'), message: t('profile.clearConfirm'), confirmLabel: t('common.delete'), danger: true });
    if (!ok) return;
    await clearAllBookings();
    toast(t('toast.deleted'), 'success');
    import('../router.js').then((m) => m.rerender());
  });
  root.querySelectorAll('[data-view-ticket]').forEach((btn) => btn.addEventListener('click', () => navigate(`#/ticket?ref=${btn.dataset.viewTicket}`)));

  const groups = ticketGroups([]);
  getTickets().then((all) => {
    const g = ticketGroups(all);
    root.querySelectorAll('[data-dash-tab]').forEach((btn) => btn.addEventListener('click', () => {
      root.querySelectorAll('[data-dash-tab]').forEach((b) => b.classList.toggle('active', b === btn));
      const target = root.querySelector('#dash-tickets');
      target.innerHTML = dashTickets(g[btn.dataset.dashTab] || groups.all);
      target.querySelectorAll('[data-view-ticket]').forEach((b) => b.addEventListener('click', () => navigate(`#/ticket?ref=${b.dataset.viewTicket}`)));
    }));
  });
}
