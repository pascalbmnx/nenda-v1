/** Local notification list rendering used by the dashboard. */
import { t, language } from '../i18n.js';
import { getNotifications, markNotificationRead } from '../services/storage.js';
import { icon, esc, emptyState } from './ui.js';

export function notificationList(limit = 5) {
  const list = getNotifications().slice(0, limit);
  if (!list.length) return emptyState(t('profile.empty'), t('toast.searchSaved'));
  return `<div class="city-list">${list.map((n) => `<button type="button" class="city-option" data-read-notif="${esc(n.id)}" ${n.link ? `data-link="${esc(n.link)}"` : ''}>
    <span class="city-pin">${icon(n.icon || 'info')}</span>
    <span><strong>${esc(language() === 'sw' ? (n.titleSw || n.title) : n.title)}</strong><small>${esc(language() === 'sw' ? (n.bodySw || n.body) : n.body)}</small></span>
    ${n.read ? '' : '<span class="badge primary">new</span>'}
  </button>`).join('')}</div>`;
}

export function bindNotificationList(root, onNavigate = () => {}) {
  root.querySelectorAll('[data-read-notif]').forEach((btn) => {
    btn.addEventListener('click', () => {
      markNotificationRead(btn.dataset.readNotif);
      if (btn.dataset.link) onNavigate(btn.dataset.link);
    });
  });
}
