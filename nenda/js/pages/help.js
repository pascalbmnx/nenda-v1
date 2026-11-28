/** Local FAQ and support interface with validated, locally saved contact form. */
import { FAQS, SUPPORT_TOPICS } from '../data/content.js';
import { addSupportMessage, getSupportMessages } from '../services/storage.js';
import { t, language } from '../i18n.js';
import { icon, esc, toast, emptyState, formatDate } from '../components/ui.js';

export function render() {
  const messages = getSupportMessages();
  return `<section class="page-hero"><div class="container-wide">
    <div class="breadcrumb"><button data-go="home">${esc(t('nav.home'))}</button>${icon('chevronRight')}<span>${esc(t('nav.help'))}</span></div>
    <h1>${esc(t('help.title'))}</h1><p>${esc(t('help.subtitle'))}</p>
  </div></section>
  <section class="section-sm"><div class="container-wide grid" style="grid-template-columns:minmax(0,1.1fr) minmax(300px,.9fr);align-items:start">
    <div>
      <div class="toolbar"><div><span class="eyebrow">FAQ</span><h2 class="mt-2">${esc(t('help.faq'))}</h2></div>
        <div class="city-search" style="margin:0;width:min(100%,260px)">${icon('search')}<input type="search" id="faq-search" placeholder="${esc(t('common.search'))}" aria-label="${esc(t('common.search'))}"></div></div>
      <div class="faq-list" id="faq-list">${FAQS.map((faq) => faqItem(faq)).join('')}</div>
    </div>
    <div>
      <div class="panel mb-5">
        <div class="panel-head"><h2>${esc(t('help.contact'))}</h2>${icon('phone')}</div>
        <div class="sim-note mb-4">${icon('info')}<span>${esc(t('help.sent'))}</span></div>
        <form id="support-form" class="form-grid" novalidate>
          <label class="form-field"><span>${esc(t('help.topic'))}</span><select class="select" name="topic">${SUPPORT_TOPICS.map((topic) => `<option value="${topic.id}">${esc(language() === 'sw' ? (topic.labelSw || topic.label) : topic.label)}</option>`).join('')}</select></label>
          <label class="form-field"><span>${esc(t('help.subject'))} <span class="req">*</span></span><input class="input" name="subject" placeholder="Short subject" required><span class="error-text" data-error="subject"></span></label>
          <label class="form-field full"><span>${esc(t('checkout.email'))} <span class="req">*</span></span><input class="input" type="email" name="email" placeholder="name@example.com" required><span class="error-text" data-error="email"></span></label>
          <label class="form-field full"><span>${esc(t('help.message'))} <span class="req">*</span></span><textarea class="textarea" name="message" rows="5" placeholder="How can we help?" required></textarea><span class="error-text" data-error="message"></span></label>
          <div class="form-field full"><button type="submit" class="btn btn-primary btn-block">${icon('share')}${esc(t('help.send'))}</button></div>
        </form>
      </div>
      <div class="panel">
        <div class="panel-head"><h2>${esc(t('help.questions'))}</h2>${icon('ticket')}</div>
        <div id="message-list">${messages.length ? messages.map(messageRow).join('') : emptyState(t('profile.empty'), t('help.subtitle'))}</div>
      </div>
    </div>
  </div></section>`;
}

function faqItem(faq) {
  const question = language() === 'sw' ? (faq.qSw || faq.q) : faq.q;
  const answer = language() === 'sw' ? (faq.aSw || faq.a) : faq.a;
  return `<div class="faq-item" data-faq-item data-search="${esc(`${question} ${answer}`.toLowerCase())}">
    <button type="button" class="faq-q" data-faq-toggle><span>${esc(question)}</span>${icon('chevronDown')}</button>
    <div class="faq-a">${esc(answer)}</div></div>`;
}

function messageRow(msg) {
  const topic = SUPPORT_TOPICS.find((t) => t.id === msg.topic);
  return `<div class="saved-place mb-3"><span class="city-pin" style="background:var(--primary-soft);color:var(--primary)">${icon('ticket')}</span>
    <div class="grow"><strong>${esc(msg.subject)}</strong><small class="text-muted">${esc(language() === 'sw' ? (topic?.labelSw || topic?.label || msg.topic) : (topic?.label || msg.topic))} · ${esc(formatDate(new Date(msg.createdAt).toISOString().slice(0, 10)))}</small><p class="hint mt-2">${esc(msg.message)}</p></div>
    <span class="badge success">${esc(msg.status.replace('saved-locally', 'local'))}</span></div>`;
}

export function mount(root) {
  root.querySelector('[data-go]').addEventListener('click', () => { window.location.hash = '#/home'; });
  root.querySelectorAll('[data-faq-toggle]').forEach((btn) => btn.addEventListener('click', () => btn.closest('[data-faq-item]').classList.toggle('open')));
  const search = root.querySelector('#faq-search');
  search.addEventListener('input', () => {
    const q = search.value.toLowerCase().trim();
    let shown = 0;
    root.querySelectorAll('[data-faq-item]').forEach((item) => {
      const match = !q || item.dataset.search.includes(q);
      item.classList.toggle('hidden', !match);
      if (match) shown += 1;
    });
  });

  const form = root.querySelector('#support-form');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    let valid = true;
    const setErr = (name, message) => {
      const el = root.querySelector(`[data-error="${name}"]`);
      if (el) el.textContent = message;
      form.elements[name].classList.toggle('invalid', Boolean(message));
      if (message) valid = false;
    };
    setErr('subject', data.subject.trim().length < 3 ? t('checkout.invalid') : '');
    setErr('email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ? '' : t('checkout.invalid'));
    setErr('message', data.message.trim().length < 10 ? t('checkout.invalid') : '');
    if (!valid) { toast(t('checkout.invalid'), 'error'); return; }
    addSupportMessage(data);
    form.reset();
    toast(t('help.sent'), 'success', t('common.done'));
    root.querySelector('#message-list').innerHTML = getSupportMessages().map(messageRow).join('');
  });
}
