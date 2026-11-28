/** Navigation, profile menu, notification panel, footer and mobile bottom bar. */
import { t, language, toggleLanguage } from '../i18n.js';
import { navigate, currentRoute } from '../router.js';
import { getPreferences, getNotifications, getProfile, markAllNotificationsRead, markNotificationRead, clearNotifications } from '../services/storage.js';
import { icon, openModal, esc, toast, closeModal } from './ui.js';

const DESKTOP_LINKS = [
  { id: 'home', label: 'nav.home', icon: 'home', path: '#/home' },
  { id: 'search', label: 'nav.search', icon: 'search', path: '#/search' },
  { id: 'routes', label: 'nav.routes', icon: 'route', path: '#/routes' },
  { id: 'tickets', label: 'nav.tickets', icon: 'ticket', path: '#/tickets' },
  { id: 'tracking', label: 'nav.tracking', icon: 'mapPin', path: '#/tracking' },
  { id: 'help', label: 'nav.help', icon: 'help', path: '#/help' }
];

const MOBILE_LINKS = [
  { id: 'home', label: 'nav.home', icon: 'home', path: '#/home' },
  { id: 'search', label: 'nav.search', icon: 'search', path: '#/search' },
  { id: 'tickets', label: 'nav.tickets', icon: 'ticket', path: '#/tickets' },
  { id: 'tracking', label: 'nav.tracking', icon: 'route', path: '#/tracking' },
  { id: 'profile', label: 'nav.profile', icon: 'user', path: '#/profile' }
];

function initials() {
  const name = getProfile().name || t('nav.profile');
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

function themeIcon() {
  return getPreferences().theme === 'dark' ? 'sun' : 'moon';
}

function activeId() {
  const route = currentRoute();
  if (route.name === 'ticket') return 'tickets';
  if (route.name === 'booking' || route.name === 'seats' || route.name === 'checkout') return 'search';
  return route.name || 'home';
}

export function renderNavbar() {
  const header = document.getElementById('site-header');
  if (!header) return;
  const unread = getNotifications().filter((n) => !n.read).length;
  header.innerHTML = `<div class="header-inner">
    <button type="button" class="icon-btn menu-btn" id="menu-btn" aria-label="${esc(t('nav.menu'))}" aria-expanded="false">${icon('menu')}</button>
    <a class="brand" href="#/home" aria-label="NENDA home">
      <span class="brand-mark">${iconSvgBrand()}</span><span class="brand-word">NENDA<span class="brand-dot">.</span></span>
    </a>
    <nav class="desktop-nav" aria-label="Primary navigation">
      ${DESKTOP_LINKS.map((link) => `<button type="button" class="nav-link" data-nav="${link.id}" data-path="${link.path}">${icon(link.icon)}<span>${esc(t(link.label))}</span></button>`).join('')}
    </nav>
    <div class="header-actions">
      <button type="button" class="icon-btn" id="theme-btn" aria-label="${esc(t('nav.theme'))}" title="${esc(t('nav.theme'))}">${icon(themeIcon())}</button>
      <button type="button" class="icon-btn" id="lang-btn" aria-label="${esc(t('nav.language'))}" title="${esc(t('nav.language'))}"><span class="fw-800" style="font-size:.76rem">${language() === 'en' ? 'SW' : 'EN'}</span></button>
      <div style="position:relative"><button type="button" class="icon-btn" id="bell-btn" aria-label="${esc(t('nav.notifications'))}" aria-haspopup="true" aria-expanded="false">${icon('bell')}${unread ? '<span class="dot"></span>' : ''}</button></div>
      <div style="position:relative"><button type="button" class="avatar-btn" id="profile-btn" aria-label="${esc(t('nav.profile'))}" aria-haspopup="true" aria-expanded="false">${esc(initials())}</button></div>
      <a class="btn btn-primary btn-sm btn-book" href="#/search">${icon('sparkle')}${esc(t('nav.book'))}</a>
    </div>
  </div>`;

  header.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.path));
  });
  header.querySelector('#theme-btn').addEventListener('click', toggleTheme);
  header.querySelector('#lang-btn').addEventListener('click', () => {
    toggleLanguage();
    renderNavbar();
    renderBottomNav();
    renderFooter();
    import('../router.js').then((mod) => mod.rerender());
    toast(t('toast.language'), 'success');
  });
  header.querySelector('#bell-btn').addEventListener('click', (event) => {
    event.stopPropagation();
    toggleDropdown('notifications', header.querySelector('#bell-btn'), notificationPanel);
  });
  header.querySelector('#profile-btn').addEventListener('click', (event) => {
    event.stopPropagation();
    toggleDropdown('profile', header.querySelector('#profile-btn'), profilePanel);
  });
  header.querySelector('#menu-btn').addEventListener('click', openMobileDrawer);
  updateNav();
}

function iconSvgBrand() {
  return `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 19V6h4l8 8V6h4v13h-4L8 11v8z" fill="#fff"/></svg>`;
}

export function updateNav() {
  const id = activeId();
  document.querySelectorAll('[data-nav]').forEach((btn) => btn.classList.toggle('active', btn.dataset.nav === id));
  document.querySelectorAll('#bottom-nav [data-nav]').forEach((btn) => btn.classList.toggle('active', btn.dataset.nav === id));
  const header = document.getElementById('site-header');
  header?.classList.toggle('scrolled', window.scrollY > 8);
}

export function renderBottomNav() {
  const nav = document.getElementById('bottom-nav');
  if (!nav) return;
  nav.innerHTML = MOBILE_LINKS.map((link) => `<button type="button" class="nav-item" data-nav="${link.id}" data-path="${link.path}">${icon(link.icon)}<span>${esc(t(link.label))}</span></button>`).join('');
  nav.querySelectorAll('[data-nav]').forEach((btn) => btn.addEventListener('click', () => navigate(btn.dataset.path)));
  updateNav();
}

function toggleTheme() {
  import('../services/storage.js').then(({ savePreferences }) => {
    const next = getPreferences().theme === 'dark' ? 'light' : 'dark';
    savePreferences({ theme: next });
    document.documentElement.setAttribute('data-theme', next);
    renderNavbar();
    renderBottomNav();
    document.querySelector('#theme-btn')?.focus();
    toast(t('toast.theme'), 'success');
  });
}

let openDropdown = null;

function toggleDropdown(name, anchor, builder) {
  if (openDropdown && openDropdown.name === name) { closeDropdown(); return; }
  closeDropdown();
  const dropdown = document.createElement('div');
  dropdown.className = `dropdown ${name === 'profile' ? 'small' : ''}`;
  dropdown.setAttribute('role', 'menu');
  dropdown.innerHTML = builder();
  anchor.parentElement.appendChild(dropdown);
  anchor.setAttribute('aria-expanded', 'true');
  openDropdown = { name, dropdown, anchor, builder };
  bindDropdown(name, dropdown);
  const dismiss = (event) => {
    if (!dropdown.contains(event.target) && event.target !== anchor) {
      closeDropdown();
      document.removeEventListener('click', dismiss, true);
    }
  };
  setTimeout(() => document.addEventListener('click', dismiss, true), 0);
}

function closeDropdown() {
  if (!openDropdown) return;
  openDropdown.dropdown.remove();
  openDropdown.anchor.setAttribute('aria-expanded', 'false');
  openDropdown = null;
}

function profilePanel() {
  const lang = language();
  return `<div class="dropdown-head"><strong>${esc(getProfile().name || t('nav.profile'))}</strong></div>
    ${[
      ['dashboard', 'nav.dashboard', 'user', '#/profile'],
      ['tickets', 'nav.tickets', 'ticket', '#/tickets'],
      ['routes', 'nav.routes', 'route', '#/routes'],
      ['help', 'nav.help', 'help', '#/help']
    ].map(([id, label, ic, path]) => `<button type="button" class="dropdown-item" data-dropdown-nav="${path}">${icon(ic)}<span>${esc(t(label))}</span></button>`).join('')}
    <div class="dropdown-foot"><button type="button" class="dropdown-item" data-dropdown-act="lang">${icon('globe')}<span class="lang-option">${esc(t('nav.language'))} <strong>${lang === 'en' ? 'English' : 'Kiswahili'}</strong></span></button>
    <button type="button" class="dropdown-item" data-dropdown-act="theme">${icon(themeIcon())}<span>${esc(lang === 'en' ? 'Toggle theme' : 'Badilisha mandhari')}</span></button></div>`;
}

function notificationPanel() {
  const list = getNotifications();
  if (!list.length) {
    return `<div class="dropdown-head"><strong>${esc(t('nav.notifications'))}</strong></div><div style="padding:22px;text-align:center;color:var(--text-muted)">${icon('bell')}<p style="margin:8px 0 0;font-size:.82rem">${esc(t('profile.empty'))}</p></div>`;
  }
  return `<div class="dropdown-head"><strong>${esc(t('nav.notifications'))}</strong><button type="button" class="btn btn-ghost btn-sm" data-dropdown-act="read-all">${esc(t('common.done'))}</button></div>
    ${list.map((n) => `<button type="button" class="dropdown-item notification-item ${n.read ? '' : 'unread'}" data-notif="${esc(n.id)}" ${n.link ? `data-link="${esc(n.link)}"` : ''}>
      ${icon(n.icon || 'info')}<span><strong style="font-size:.82rem">${esc(language() === 'sw' ? (n.titleSw || n.title) : n.title)}</strong><small>${esc(language() === 'sw' ? (n.bodySw || n.body) : n.body)}</small></span>
    </button>`).join('')}
    <div class="dropdown-foot"><button type="button" class="btn btn-ghost btn-sm btn-block" data-dropdown-act="clear-notifs">${esc(t('common.clear'))}</button></div>`;
}

function bindDropdown(name, dropdown) {
  dropdown.querySelectorAll('[data-dropdown-nav]').forEach((btn) => btn.addEventListener('click', () => { closeDropdown(); navigate(btn.dataset.dropdownNav); }));
  dropdown.querySelectorAll('[data-notif]').forEach((btn) => {
    btn.addEventListener('click', () => {
      markNotificationRead(btn.dataset.notif);
      const link = btn.dataset.link;
      closeDropdown();
      renderNavbar();
      if (link) navigate(link);
    });
  });
  dropdown.querySelector('[data-dropdown-act="read-all"]')?.addEventListener('click', () => { markAllNotificationsRead(); closeDropdown(); renderNavbar(); });
  dropdown.querySelector('[data-dropdown-act="clear-notifs"]')?.addEventListener('click', () => { clearNotifications(); closeDropdown(); renderNavbar(); });
  dropdown.querySelector('[data-dropdown-act="lang"]')?.addEventListener('click', () => { closeDropdown(); toggleLanguage(); renderNavbar(); renderBottomNav(); renderFooter(); import('../router.js').then((m) => m.rerender()); });
  dropdown.querySelector('[data-dropdown-act="theme"]')?.addEventListener('click', () => { closeDropdown(); toggleTheme(); });
}

function openMobileDrawer() {
  const body = `<div class="city-list">${DESKTOP_LINKS.map((link) => `<button type="button" class="city-option" data-drawer-nav="${link.path}"><span class="city-pin">${icon(link.icon)}</span><strong>${esc(t(link.label))}</strong><span class="chev">${icon('chevronRight')}</span></button>`).join('')}
    <button type="button" class="city-option" data-drawer-nav="#/profile"><span class="city-pin">${icon('user')}</span><strong>${esc(t('nav.profile'))}</strong><span class="chev">${icon('chevronRight')}</span></button></div>`;
  const modal = openModal({ title: t('nav.menu'), body, size: 'small' });
  modal?.element.querySelectorAll('[data-drawer-nav]').forEach((btn) => btn.addEventListener('click', () => { closeModal(true); navigate(btn.dataset.drawerNav); }));
}

export function renderFooter() {
  const footer = document.getElementById('site-footer');
  if (!footer) return;
  const product = [
    ['#/search', 'nav.search'], ['#/routes', 'nav.routes'], ['#/tickets', 'nav.tickets'], ['#/tracking', 'nav.tracking']
  ];
  const support = [
    ['#/help', 'nav.help'], ['#/profile', 'nav.profile'], ['#/home', 'nav.home']
  ];
  footer.innerHTML = `<div class="container-wide">
    <div class="footer-grid">
      <div class="footer-brand">
        <a class="brand" href="#/home"><span class="brand-mark">${iconSvgBrand()}</span><span class="brand-word">NENDA<span class="brand-dot">.</span></span></a>
        <p>${esc(t('footer.about'))}</p>
        <span class="badge warning">${icon('info')}${esc(t('common.demo'))}</span>
      </div>
      <div class="footer-col"><h5>${esc(t('footer.product'))}</h5>${product.map(([path, label]) => `<a href="${path}">${esc(t(label))}</a>`).join('')}</div>
      <div class="footer-col"><h5>${esc(t('footer.support'))}</h5>${support.map(([path, label]) => `<a href="${path}">${esc(t(label))}</a>`).join('')}</div>
      <div class="footer-col"><h5>${esc(t('footer.legal'))}</h5>
        <button type="button" data-footer="privacy">${esc(t('footer.privacy'))}</button>
        <button type="button" data-footer="accessibility">${esc(t('footer.accessibility'))}</button>
        <button type="button" data-footer="theme">${esc(t('nav.theme'))}</button>
        <button type="button" data-footer="lang">${esc(t('nav.language'))}</button>
      </div>
    </div>
    <div class="footer-bottom"><span>© ${new Date().getFullYear()} ${esc(t('footer.rights'))}</span><span class="footer-note">${esc(t('footer.disclaimer'))}</span></div>
  </div>`;
  footer.querySelector('[data-footer="privacy"]').addEventListener('click', () => openModal({
    title: t('footer.privacy'), size: 'small',
    body: `<p class="text-soft">${esc(t('tickets.subtitle'))} Preferences, recent searches and profile details use LocalStorage; tickets use IndexedDB. Clearing browser site data removes everything. No information is sent anywhere.</p>`,
    foot: `<button type="button" class="btn btn-primary" data-close>${esc(t('common.close'))}</button>`
  }));
  footer.querySelector('[data-footer="accessibility"]').addEventListener('click', () => openModal({
    title: t('footer.accessibility'), size: 'small',
    body: `<p class="text-soft">Keyboard navigation, visible focus states, labelled controls and screen-reader announcements are supported. Enable “Reduce motion” in your dashboard or your operating system to minimise animations.</p>`,
    foot: `<button type="button" class="btn btn-primary" data-close>${esc(t('common.close'))}</button>`
  }));
  footer.querySelector('[data-footer="theme"]').addEventListener('click', toggleTheme);
  footer.querySelector('[data-footer="lang"]').addEventListener('click', () => { toggleLanguage(); renderNavbar(); renderBottomNav(); renderFooter(); import('../router.js').then((m) => m.rerender()); });
}
