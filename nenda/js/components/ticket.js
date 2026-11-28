/** Airline boarding-pass style ticket and animated journey timeline. */
import { cityName, terminalLabel } from '../data/destinations.js';
import { getOperator, getCategory, formatTZS } from '../data/operators.js';
import { formatDuration } from '../data/routes.js';
import { JOURNEY_STAGES } from '../data/content.js';
import { t, language, localized } from '../i18n.js';
import { stageIndex } from '../services/booking.js';
import { qrSvg } from '../services/qr.js';
import { downloadTicketPdf } from '../services/pdf.js';
import { icon, esc, toast, shareSummary, startCountdown, confirmDialog } from './ui.js';

export function ticketCardHtml(ticket, options = {}) {
  if (!ticket) return '';
  const lang = language();
  const operator = getOperator(ticket.operatorId);
  const category = getCategory(ticket.categoryId);
  const from = cityName(ticket.from, lang);
  const to = cityName(ticket.to, lang);
  const stage = JOURNEY_STAGES.find((s) => s.id === ticket.stage) || JOURNEY_STAGES[0];
  const statusLabel = ticket.status === 'cancelled' ? t('tickets.cancelled') : t('common.demo');
  return `<article class="ticket-card ticket-generated" data-ticket-card>
    <div class="ticket-top">
      <div class="row-between"><span class="brand-word">NENDA<span class="brand-dot">.</span></span><span class="badge warning" style="background:rgba(255,255,255,.16);color:#fff">${icon('info')}${esc(statusLabel)}</span></div>
      <h2>${esc(from)} <span style="opacity:.6">→</span> ${esc(to)}</h2>
      <div class="ticket-route">
        <div class="point"><strong>${esc(ticket.depart)}</strong><small>${esc(t('ticket.departureTerminal'))}: ${esc(terminalLabel(ticket.terminalFrom, lang))}</small></div>
        <div class="arrow">${icon('arrowRight')}</div>
        <div class="point" style="text-align:right"><strong>${esc(ticket.arrive)}</strong><small>${esc(t('ticket.destinationTerminal'))}: ${esc(terminalLabel(ticket.terminalTo, lang))}</small></div>
      </div>
    </div>
    <div class="ticket-perf">
      <div class="ticket-field"><small>${esc(t('ticket.passenger'))}</small><strong>${esc((ticket.passengers || []).map((p) => p.name).join(', '))}</strong></div>
      <div class="ticket-field"><small>${esc(t('ticket.operator'))}</small><strong>${esc(lang === 'sw' ? (operator.nameSw || operator.name) : operator.name)}</strong></div>
      <div class="ticket-field"><small>${esc(t('ticket.total'))}</small><strong>${esc(formatTZS(ticket.total))}</strong></div>
      <div class="ticket-field"><small>${esc(t('ticket.seats'))}</small><strong>${esc((ticket.seats || []).join(', '))}</strong></div>
      <div class="ticket-field"><small>${esc(t('ticket.category'))}</small><strong>${esc(localized(category))}</strong></div>
      <div class="ticket-field"><small>${esc(t('ticket.duration'))}</small><strong>${esc(formatDuration(ticket.duration))}</strong></div>
    </div>
    <div class="ticket-bottom">
      <div class="qr-box">${qrSvg(ticket.qrPayload || ticket.reference, { foreground: '#0b1024' })}</div>
      <div class="ticket-ref">
        <small class="text-muted" style="font-size:.7rem;text-transform:uppercase;letter-spacing:.08em;font-weight:750">${esc(t('tickets.reference'))}</small>
        <div class="mono">${esc(ticket.reference)}</div>
        <div class="row gap-2 mt-2 wrap"><span class="badge success">${icon('checkCircle')}${esc(t('ticket.status'))}: ${esc(ticket.status)}</span><span class="badge warning">${icon('info')}${esc(t('ticket.paymentStatus'))}: ${esc(t('common.demo'))}</span></div>
        <div class="hint mt-2">${esc(t('ticket.subtitle'))}</div>
      </div>
    </div>
    <div class="status-strip">
      <span class="row gap-2">${icon('route')}${esc(t('ticket.stage'))}: <strong>${esc(lang === 'sw' ? stage.labelSw : stage.label)}</strong></span>
      <span class="row gap-2">${icon('calendar')}${esc(t('search.depart'))}: <strong>${esc(ticket.date)} · ${esc(ticket.depart)}</strong></span>
    </div>
  </article>`;
}

export function pdfLabels(ticket) {
  const lang = language();
  const operator = getOperator(ticket.operatorId);
  const category = getCategory(ticket.categoryId);
  return {
    subtitle: lang === 'sw' ? 'SAFARI YA BASI — UIGAJI WA NDANI' : 'TANZANIA BUS JOURNEY — LOCAL SIMULATION',
    route: `${cityName(ticket.from, lang)} → ${cityName(ticket.to, lang)}`,
    reference: t('tickets.reference'),
    passenger: t('ticket.passenger'), operator: t('ticket.operator'), bus: t('ticket.bus'),
    category: t('ticket.category'), seats: t('ticket.seats'),
    departureTerminal: t('ticket.departureTerminal'), destinationTerminal: t('ticket.destinationTerminal'),
    duration: t('ticket.duration'), fare: t('ticket.fare'), fee: t('ticket.fee'), total: t('ticket.total'),
    notice: lang === 'sw' ? 'Uigaji tu — hakuna fedha zilizohamishwa wala kampuni kutahadharishwa.' : 'Simulation only — no money was transferred and no operator was notified.',
    notice2: lang === 'sw' ? 'Hati hii ni rekodi ya uigaji, si tikiti halisi.' : 'This document is a locally stored demo record, not a real travel ticket.',
    operatorName: lang === 'sw' ? (operator.nameSw || operator.name) : operator.name,
    categoryName: localized(category),
    terminalFrom: terminalLabel(ticket.terminalFrom, lang),
    terminalTo: terminalLabel(ticket.terminalTo, lang),
    durationValue: formatDuration(ticket.duration)
  };
}

export function bindTicketActions(root, ticket, { onUpdate = () => {}, onDelete = null } = {}) {
  if (!root) return;
  root.querySelectorAll('[data-ticket-action]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const action = btn.dataset.ticketAction;
      if (action === 'copy') {
        try {
          await navigator.clipboard.writeText(ticket.reference);
          toast(t('toast.copied'), 'success');
        } catch (e) {
          const input = document.createElement('textarea');
          input.value = ticket.reference; document.body.appendChild(input); input.select();
          document.execCommand('copy'); input.remove();
          toast(t('toast.copied'), 'success');
        }
      }
      if (action === 'download') {
        downloadTicketPdf(ticket, pdfLabels(ticket));
        toast(t('ticket.download'), 'success');
      }
      if (action === 'print') window.print();
      if (action === 'share') {
        const text = t('share.body', {
          from: cityName(ticket.from), to: cityName(ticket.to), date: ticket.date,
          seats: ticket.seats.join(', '), ref: ticket.reference
        });
        await shareSummary(text, `NENDA · ${ticket.reference}`);
      }
      if (action === 'save') {
        toast(t('ticket.saved'), 'success');
        btn.disabled = true;
      }
      if (action === 'delete' && onDelete) {
        const ok = await confirmDialog({ title: t('tickets.delete'), message: t('tickets.deleteConfirm'), confirmLabel: t('common.delete'), danger: true });
        if (ok) await onDelete(ticket);
      }
      if (action === 'advance') {
        const { advanceStage } = await import('../services/booking.js');
        const updated = await advanceStage(ticket.reference);
        if (updated) { onUpdate(updated); toast(t('ticket.advance'), 'success'); }
      }
    });
  });
}

export function journeyTimelineHtml(ticket) {
  const index = stageIndex(ticket.stage);
  const percent = Math.round((index / (JOURNEY_STAGES.length - 1)) * 100);
  const circumference = 2 * Math.PI * 32;
  const offset = circumference * (1 - index / (JOURNEY_STAGES.length - 1));
  return `<div class="timeline-card">
    <div class="progress-head">
      <div><h2>${esc(t('ticket.journey'))}</h2><p class="text-soft mb-0">${esc(t('tracking.subtitle'))}</p></div>
      <div class="progress-ring" role="img" aria-label="${percent}% ${esc(t('ticket.progress'))}">
        <svg width="74" height="74" viewBox="0 0 74 74"><circle class="ring-bg" cx="37" cy="37" r="32" fill="none" stroke-width="7"/><circle class="ring-fg" cx="37" cy="37" r="32" fill="none" stroke-width="7" stroke-linecap="round" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"/></svg>
        <span>${percent}%</span>
      </div>
    </div>
    <div class="road-timeline"><div class="timeline-inner">
      <div class="timeline-track"><div class="timeline-track-fill" style="width:${percent}%"></div><div class="timeline-track-dashes"></div></div>
      <div class="timeline-bus" style="left:calc(3% + ${percent}% * 0.94)" aria-hidden="true">${busTimelineSvg()}</div>
      <div class="timeline-stages">
        ${JOURNEY_STAGES.map((stage, i) => `<div class="stage ${i < index ? 'done' : ''} ${i === index ? 'current' : ''}"><div class="stage-dot"></div><small>${esc(language() === 'sw' ? stage.labelSw : stage.label)}</small></div>`).join('')}
      </div>
    </div></div>
    <div class="journey-meta">
      <div class="meta-box"><small>${esc(t('ticket.stage'))}</small><strong>${esc(language() === 'sw' ? JOURNEY_STAGES[index].labelSw : JOURNEY_STAGES[index].label)}</strong></div>
      <div class="meta-box"><small>${esc(t('tracking.progress'))}</small><strong>${percent}%</strong></div>
      <div class="meta-box"><small>${esc(t('tracking.departure'))}</small><strong>${esc(ticket.depart)}</strong></div>
      <div class="meta-box"><small>${esc(t('tracking.destination'))}</small><strong>${esc(cityName(ticket.to))}</strong></div>
    </div>
    <div class="row gap-3 wrap mt-6 no-print">
      <button type="button" class="btn btn-primary btn-sm" data-ticket-action="advance" ${index >= JOURNEY_STAGES.length - 1 ? 'disabled' : ''}>${icon('play')}${esc(t('ticket.advance'))}</button>
      <span class="local-badge">${icon('info')}${esc(t('tracking.notice'))}</span>
    </div>
    <div id="ticket-countdown" class="countdown mt-5" aria-label="${esc(t('search.depart'))}"></div>
  </div>`;
}

function busTimelineSvg() {
  return `<svg viewBox="0 0 60 34" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="5" width="50" height="22" rx="7" fill="currentColor"/><rect x="7" y="9" width="15" height="8" rx="2" fill="#fff" opacity=".85"/><rect x="24" y="9" width="12" height="8" rx="2" fill="#fff" opacity=".85"/><rect x="38" y="9" width="10" height="8" rx="2" fill="#fff" opacity=".85"/><circle cx="15" cy="28" r="4" fill="#111827"/><circle cx="43" cy="28" r="4" fill="#111827"/><path d="M53 16h5" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`;
}

export function startTicketCountdown(root, ticket) {
  const element = root?.querySelector('#ticket-countdown');
  if (!element) return () => {};
  return startCountdown(element, ticket.date, ticket.depart);
}
