/** Digital ticket view with downloads, sharing, local save and animated progress. */
import { getTicket } from '../services/storage.js';
import { t } from '../i18n.js';
import { navigate } from '../router.js';
import { icon, esc, emptyState, toast } from '../components/ui.js';
import { ticketCardHtml, journeyTimelineHtml, bindTicketActions, startTicketCountdown } from '../components/ticket.js';

export async function render(params) {
  const ref = params.get('ref') || '';
  const ticket = await getTicket(ref);
  if (!ticket) {
    return `<section class="section"><div class="container">${emptyState(t('tickets.empty'), t('tickets.emptyBody'), `<a class="btn btn-primary mt-4" href="#/tickets">${icon('ticket')}${esc(t('nav.tickets'))}</a>`)}</div></section>`;
  }
  return `<section class="page-hero"><div class="container-wide">
    <div class="breadcrumb"><button data-go="tickets">${esc(t('nav.tickets'))}</button>${icon('chevronRight')}<span>${esc(t('ticket.title'))}</span></div>
    <h1>${esc(t('ticket.title'))}</h1><p>${esc(t('ticket.subtitle'))}</p>
  </div></section>
  <section class="section-sm"><div class="container" style="max-width:960px">
    <div class="toolbar no-print"><div><span class="eyebrow">${esc(ticket.reference)}</span><h2 class="mt-2">${esc(t('ticket.title'))}</h2></div>
      <button type="button" class="btn btn-outline btn-sm" data-go="tickets">${icon('arrowLeft')}${esc(t('nav.tickets'))}</button></div>
    <div id="ticket-render">${ticketCardHtml(ticket)}</div>
    <div class="row gap-2 wrap mt-5 no-print" id="ticket-actions">
      <button type="button" class="btn btn-primary" data-ticket-action="download">${icon('download')}${esc(t('ticket.download'))}</button>
      <button type="button" class="btn btn-outline" data-ticket-action="print">${icon('print')}${esc(t('ticket.print'))}</button>
      <button type="button" class="btn btn-outline" data-ticket-action="copy">${icon('copy')}${esc(t('ticket.copy'))}</button>
      <button type="button" class="btn btn-outline" data-ticket-action="share">${icon('share')}${esc(t('ticket.share'))}</button>
      <button type="button" class="btn btn-outline" data-ticket-action="save">${icon('checkCircle')}${esc(t('ticket.save'))}</button>
      <button type="button" class="btn btn-ghost" data-action="track">${icon('route')}${esc(t('tickets.track'))}</button>
    </div>
    <div class="sim-note mt-5 no-print">${icon('info')}<span>${esc(t('ticket.subtitle'))} ${esc(t('seats.note'))}</span></div>
    <div class="mt-6" id="journey-section">${journeyTimelineHtml(ticket)}</div>
  </div></section>`;
}

export function mount(root, params) {
  const ref = params.get('ref') || '';
  let stopCountdown = () => {};

  function renderJourney(ticket) {
    const section = root.querySelector('#journey-section');
    if (!section) return;
    stopCountdown();
    section.innerHTML = journeyTimelineHtml(ticket);
    bindTicketActions(section, ticket, { onUpdate: renderJourney });
    stopCountdown = startTicketCountdown(section, ticket);
  }

  getTicket(ref).then((ticket) => {
    if (!ticket) return;
    bindTicketActions(root.querySelector('#ticket-actions'), ticket, { onUpdate: renderJourney });
    renderJourney(ticket);
    root.querySelector('[data-action="track"]')?.addEventListener('click', () => navigate(`#/tracking?ref=${ref}`));
    root.querySelectorAll('[data-go]').forEach((btn) => btn.addEventListener('click', () => navigate(`#/${btn.dataset.go}`)));
  });
  return () => stopCountdown();
}
