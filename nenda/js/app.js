/** NENDA application bootstrap. */
import { getPreferences } from './services/storage.js';
import { setLanguage, t } from './i18n.js';
import { initRouter } from './router.js';
import { renderNavbar, renderBottomNav, renderFooter, updateNav } from './components/navbar.js';
import { toast, announce } from './components/ui.js';

function applyPreferences() {
  const prefs = getPreferences();
  document.documentElement.setAttribute('data-theme', prefs.theme === 'dark' ? 'dark' : 'light');
  document.documentElement.setAttribute('data-reduced-motion', String(Boolean(prefs.reducedMotion)));
  setLanguage(prefs.language);
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch(() => {
      // Offline support is optional; the app works normally without it.
    });
  });
}

function boot() {
  applyPreferences();
  renderNavbar();
  renderBottomNav();
  renderFooter();
  initRouter();
  registerServiceWorker();

  window.addEventListener('scroll', updateNav, { passive: true });
  window.addEventListener('hashchange', updateNav);
  window.addEventListener('offline', () => { toast(t('toast.offline'), 'warning', t('common.demo')); announce(t('toast.offline')); });
  window.addEventListener('online', () => announce(t('common.done')));

  const bootScreen = document.getElementById('boot-screen');
  setTimeout(() => {
    bootScreen?.classList.add('done');
    setTimeout(() => bootScreen?.remove(), 500);
  }, 420);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
