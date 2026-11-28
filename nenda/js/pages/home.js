/** Premium homepage: hero, animated bus, advanced search and editorial sections. */
import { DESTINATIONS, getDestination, cityName } from '../data/destinations.js';
import { OPERATORS, BUS_CATEGORIES, getCategory, formatTZS } from '../data/operators.js';
import { popularRoutes, getRoute, formatDuration } from '../data/routes.js';
import { TESTIMONIALS, WHY_CHOOSE, BOOKING_STEPS, TRAVEL_TIPS, FAQS } from '../data/content.js';
import { getPreferences, getRecentSearches, smartSuggestions } from '../services/storage.js';
import { t, localized, language } from '../i18n.js';
import { navigate } from '../router.js';
import { icon, iconSvg, esc, busArtwork, destinationArt, openModal, closeModal, toast, todayISO, revealOnScroll } from '../components/ui.js';

function searchCard() {
  const prefs = getPreferences();
  return `<div class="search-card-wrap"><div class="container-wide">
    <div class="search-card" id="search-card">
      <div class="search-card-head">
        <div><span class="eyebrow">${esc(t('hero.eyebrow'))}</span><h2 class="mt-2">${esc(t('search.title'))}</h2></div>
        <div class="trip-tabs" role="group" aria-label="${esc(t('search.title'))}">
          <button type="button" class="trip-tab active" data-trip="oneway">${esc(t('search.oneway'))}</button>
          <button type="button" class="trip-tab" data-trip="return">${esc(t('search.return'))}</button>
        </div>
      </div>
      <form id="hero-search" novalidate>
        <div class="search-fields">
          <div class="field">
            <label for="from-field">${esc(t('search.from'))}</label>
            <button type="button" class="field-control" id="from-field" data-pick="from" aria-haspopup="dialog">
              ${iconSvg('mapPin')}
              <span class="field-text"><strong id="from-label">Dar es Salaam</strong><small id="from-terminal">Ubungo Bus Terminal</small></span>
            </button>
          </div>
          <button type="button" class="swap-btn" id="swap-btn" aria-label="${esc(t('search.swap'))}" title="${esc(t('search.swap'))}">${icon('swap')}</button>
          <div class="field">
            <label for="to-field">${esc(t('search.to'))}</label>
            <button type="button" class="field-control" id="to-field" data-pick="to" aria-haspopup="dialog">
              ${iconSvg('flag')}
              <span class="field-text"><strong id="to-label">Dodoma</strong><small id="to-terminal">Dodoma Main Bus Terminal</small></span>
            </button>
          </div>
          <div class="field"><label for="depart-date">${esc(t('search.depart'))}</label>
            <div class="field-control">${icon('calendar')}<input type="date" id="depart-date" value="${todayISO(1)}" required aria-label="${esc(t('search.depart'))}"></div>
          </div>
          <div class="field" id="return-field" style="display:none"><label for="return-date">${esc(t('search.returnDate'))}</label>
            <div class="field-control">${icon('calendar')}<input type="date" id="return-date" aria-label="${esc(t('search.returnDate'))}"></div>
          </div>
          <div class="field"><label>${esc(t('search.passengers'))}</label>
            <div class="stepper" role="group" aria-label="${esc(t('search.passengers'))}">
              <button type="button" data-step="-1" aria-label="Remove passenger">−</button><strong id="passenger-count">1</strong><button type="button" data-step="1" aria-label="Add passenger">+</button>
            </div>
          </div>
          <button type="submit" class="btn btn-primary search-submit">${icon('search')}${esc(t('search.button'))}</button>
        </div>
        <div class="recent-searches" id="recent-searches"></div>
      </form>
    </div>
  </div></div>`;
}

function heroSection() {
  const operator = OPERATORS[0];
  return `<section class="hero">
    <div class="container-wide hero-grid">
      <div class="hero-copy">
        <span class="hero-chip">${icon('sparkle')}${esc(t('hero.live'))}</span>
        <h1>${esc(t('hero.title1'))} <span class="accent">${esc(t('hero.title2'))}</span></h1>
        <p class="hero-subtitle">${esc(t('hero.subtitle'))}</p>
        <div class="row wrap gap-3">
          <a class="btn btn-primary btn-lg" href="#/search">${icon('bus')}${esc(t('nav.search'))}</a>
          <a class="btn btn-outline btn-lg" style="color:#fff;border-color:rgba(255,255,255,.4);background:rgba(255,255,255,.08)" href="#/routes">${icon('route')}${esc(t('nav.routes'))}</a>
        </div>
        <div class="hero-stats">
          <div class="hero-stat"><strong>${DESTINATIONS.length}</strong><span>${esc(t('hero.stat1'))}</span></div>
          <div class="hero-stat"><strong>${OPERATORS.length}</strong><span>${esc(t('hero.stat2'))}</span></div>
          <div class="hero-stat"><strong>100%</strong><span>${esc(t('hero.stat3'))}</span></div>
        </div>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="hero-bus-scene">
          <svg class="hero-cloud one" width="90" height="34" viewBox="0 0 90 34"><path d="M18 30a13 13 0 0 1 0-26 16 16 0 0 1 30 4 11 11 0 0 1 15 22z" fill="#fff" opacity=".8"/></svg>
          <svg class="hero-cloud two" width="110" height="40" viewBox="0 0 90 34"><path d="M18 30a13 13 0 0 1 0-26 16 16 0 0 1 30 4 11 11 0 0 1 15 22z" fill="#fff" opacity=".8"/></svg>
          <svg class="hero-hill" viewBox="0 0 560 120" preserveAspectRatio="none"><path d="M0 110c90-70 160-20 250-70s180 60 310-20v100H0z" fill="#1e3a8a"/><path d="M0 118c120-40 200 10 300-30s180 30 260-10v50H0z" fill="#172554"/></svg>
          <div class="hero-road-wrap"><div class="hero-bus">${busArtwork(operator, { hero: true })}</div><div class="hero-road"></div></div>
          <div class="hero-float-card top">${icon('shieldCheck')}<span>${esc(t('hero.live'))}</span></div>
          <div class="hero-float-card bottom">${icon('seat')}<span>${esc(t('hero.seats'))} <strong>44</strong></span></div>
        </div>
      </div>
    </div>
  </section>`;
}

function destinationsSection() {
  const cities = DESTINATIONS.filter((c) => c.popular).slice(0, 8);
  return `<section class="section-sm" id="destinations"><div class="container">
    <div class="section-head reveal"><div><span class="eyebrow">${esc(t('nav.routes'))}</span><h2 class="mt-3">${esc(t('home.destinations'))}</h2><p>${esc(t('home.destinationsSub'))}</p></div><a class="btn btn-outline" href="#/routes">${esc(t('home.viewAll'))}${icon('arrowRight')}</a></div>
    <div class="destination-grid">
      ${cities.map((city, i) => {
        const route = getRoute('dar', city.id);
        return `<button type="button" class="destination-card reveal delay-${i % 3}" data-dest="${city.id}">
          <div style="position:relative">${destinationArt(city)}<span class="dest-price">${esc(t('home.from'))} ${formatTZS(route?.price || 12000)}</span></div>
          <div class="dest-info"><h4>${esc(localized(city, 'name'))}</h4><p>${esc(localized(city, 'tagline'))}</p></div>
        </button>`;
      }).join('')}
    </div>
  </div></section>`;
}

function recommendedSection() {
  const routes = popularRoutes(4);
  return `<section class="section-sm" style="padding-top:0"><div class="container">
    <div class="section-head reveal"><div><span class="eyebrow">${esc(t('home.recommended'))}</span><h2 class="mt-3">${esc(t('home.recommended'))}</h2><p>${esc(t('home.recommendedSub'))}</p></div></div>
    <div class="grid grid-4">
      ${routes.map((route) => `<button type="button" class="feature-card reveal" data-route="${route.from}|${route.to}" style="text-align:left">
        <div class="row-between"><span class="badge primary">${icon('star')}4.6+</span>${icon('arrowRight')}</div>
        <h4 class="mt-4">${esc(cityName(route.from))} → ${esc(cityName(route.to))}</h4>
        <p class="mt-2">${route.km} km · ${formatDuration(route.minutes)}</p>
        <div class="divider" style="margin:14px 0"></div>
        <div class="row-between"><span class="text-muted" style="font-size:.74rem">${esc(t('home.from'))}</span><strong class="text-primary">${formatTZS(route.price)}</strong></div>
      </button>`).join('')}
    </div>
  </div></section>`;
}

function operatorSection() {
  return `<section class="section-sm" style="padding-top:0"><div class="container">
    <div class="section-head reveal"><div><span class="eyebrow">${esc(t('home.operators'))}</span><h2 class="mt-3">${esc(t('home.operators'))}</h2><p>${esc(t('home.operatorsSub'))}</p></div></div>
    <div class="operator-grid">
      ${OPERATORS.slice(0, 8).map((op) => `<button type="button" class="operator-card reveal" data-operator="${op.id}">
        <span class="operator-logo" style="background:linear-gradient(140deg,${op.color},${op.color2})">${icon(op.logo)}</span>
        <span><strong>${esc(localized(op, 'name'))}</strong><small class="row gap-1" style="justify-content:flex-start;color:var(--amber-500)">${icon('star')}${op.rating} · ${op.founded}</small></span>
      </button>`).join('')}
    </div>
  </div></section>`;
}

function whySection() {
  return `<section class="section" style="background:var(--surface-2);border-block:1px solid var(--border)"><div class="container">
    <div class="section-head reveal"><div><span class="eyebrow">NENDA</span><h2 class="mt-3">${esc(t('home.why'))}</h2><p>${esc(t('home.whySub'))}</p></div></div>
    <div class="feature-grid">${WHY_CHOOSE.map((item) => `<div class="feature-card reveal"><span class="feature-icon">${icon(item.icon)}</span><h4>${esc(localized(item, 'title'))}</h4><p>${esc(localized(item, 'body'))}</p></div>`).join('')}</div>
  </div></section>`;
}

function howSection() {
  return `<section class="section"><div class="container split-section">
    <div class="reveal"><span class="eyebrow">${esc(t('home.how'))}</span><h2 class="mt-3">${esc(t('home.how'))}</h2><p class="text-soft mt-4">${esc(t('home.howSub'))}</p>
      <div class="cta-band mt-6" style="padding:28px"><strong style="font-size:1.1rem">${esc(t('common.demo'))}</strong><p class="mt-2" style="font-size:.85rem">${esc(t('seats.note'))}</p></div>
    </div>
    <div class="steps">${BOOKING_STEPS.map((step) => `<div class="step-item reveal"><span class="step-num">${step.id.slice(1)}</span><div><h4>${esc(localized(step, 'title'))}</h4><p>${esc(localized(step, 'body'))}</p></div></div>`).join('')}</div>
  </div></section>`;
}

function testimonialsSection() {
  return `<section class="section-sm" style="padding-top:0"><div class="container">
    <div class="section-head reveal"><div><span class="eyebrow">${esc(t('home.testimonials'))}</span><h2 class="mt-3">${esc(t('home.testimonials'))}</h2><p>${esc(t('home.testimonialsSub'))}</p></div></div>
    <div class="testimonial-grid">${TESTIMONIALS.map((item) => `<div class="testimonial reveal"><div class="stars">${Array.from({ length: 5 }, (_, i) => `<span style="opacity:${i < item.rating ? 1 : 0.25};display:inline-flex;width:13px;height:13px">${icon('star')}</span>`).join('')}</div><p>“${esc(item.quote)}”</p><div class="reviewer"><span class="avatar" style="background:${item.color}22;color:${item.color}">${item.initials}</span><span><strong style="font-size:.86rem">${esc(item.name)}</strong><small class="text-muted" style="display:block">${esc(item.city)}</small></span></div></div>`).join('')}</div>
  </div></section>`;
}

function tipsSection() {
  return `<section class="section-sm" style="padding-top:0"><div class="container">
    <div class="section-head reveal"><div><span class="eyebrow">${esc(t('home.tips'))}</span><h2 class="mt-3">${esc(t('home.tips'))}</h2><p>${esc(t('home.tipsSub'))}</p></div></div>
    <div class="tips-grid">${TRAVEL_TIPS.map((tip) => `<div class="tip-card reveal">${icon(tip.icon)}<div><h4>${esc(localized(tip, 'title'))}</h4><p>${esc(localized(tip, 'body'))}</p></div></div>`).join('')}</div>
  </div></section>`;
}

function fareSection() {
  return `<section class="section-sm" style="padding-top:0"><div class="container">
    <div class="split-section">
      <div class="reveal"><span class="eyebrow">${esc(t('fare.title'))}</span><h2 class="mt-3">${esc(t('fare.title'))}</h2><p class="text-soft mt-3">${esc(t('fare.subtitle'))}</p>
        <div class="panel mt-5" style="box-shadow:none">
          <div class="form-grid">
            <label class="form-field"><span>${esc(t('search.from'))}</span><select class="select" id="calc-from">${DESTINATIONS.map((c) => `<option value="${c.id}">${esc(localized(c, 'name'))}</option>`).join('')}</select></label>
            <label class="form-field"><span>${esc(t('search.to'))}</span><select class="select" id="calc-to">${DESTINATIONS.map((c) => `<option value="${c.id}" ${c.id === 'dod' ? 'selected' : ''}>${esc(localized(c, 'name'))}</option>`).join('')}</select></label>
            <label class="form-field"><span>${esc(t('fare.category'))}</span><select class="select" id="calc-category">${BUS_CATEGORIES.map((c) => `<option value="${c.id}">${esc(localized(c))}</option>`).join('')}</select></label>
            <label class="form-field"><span>${esc(t('fare.passengers'))}</span><input class="input" id="calc-passengers" type="number" min="1" max="6" value="1"></label>
          </div>
        </div>
      </div>
      <div class="calc-output reveal delay-1"><span class="eyebrow">${esc(t('fare.estimate'))}</span><strong id="calc-total" class="mt-3">—</strong>
        <div class="mt-4"><div class="fee-line"><span>${esc(t('seats.fare'))}</span><strong id="calc-fare">—</strong></div><div class="fee-line"><span>${esc(t('seats.fee'))}</span><strong id="calc-fee">—</strong></div></div>
        <p class="hint mt-4">${esc(t('seats.note'))}</p>
        <button type="button" class="btn btn-primary btn-sm mt-3" id="calc-search">${icon('search')}${esc(t('search.button'))}</button>
      </div>
    </div>
  </div></section>`;
}

function faqSection() {
  return `<section class="section-sm" style="padding-top:0"><div class="container">
    <div class="section-head reveal"><div><span class="eyebrow">FAQ</span><h2 class="mt-3">${esc(t('home.faq'))}</h2><p>${esc(t('home.faqSub'))}</p></div><a class="btn btn-outline" href="#/help">${esc(t('home.viewAll'))}${icon('arrowRight')}</a></div>
    <div class="faq-list">${FAQS.slice(0, 4).map((faq) => `<div class="faq-item reveal"><button type="button" class="faq-q" data-faq="${faq.id}"><span>${esc(faq.q)}</span>${icon('chevronDown')}</button><div class="faq-a">${esc(faq.a)}</div></div>`).join('')}</div>
  </div></section>`;
}

function ctaSection() {
  return `<section class="section-sm" style="padding-top:0"><div class="container"><div class="cta-band reveal">
    <span class="badge" style="background:rgba(255,255,255,.18);color:#fff">${icon('sparkle')}NENDA</span>
    <h2 class="mt-3">${esc(t('home.ctaTitle'))}</h2><p>${esc(t('home.ctaBody'))}</p>
    <a class="btn btn-primary btn-lg mt-3" style="background:#fff;color:#312e81" href="#/routes">${icon('route')}${esc(t('home.explore'))}</a>
  </div></div></section>`;
}

export function render() {
  return `${heroSection()}${searchCard()}${destinationsSection()}${recommendedSection()}${operatorSection()}${whySection()}${howSection()}${testimonialsSection()}${tipsSection()}${fareSection()}${faqSection()}${ctaSection()}`;
}

export function mount(root) {
  const state = {
    from: 'dar', to: 'dod', terminalFrom: getDestination('dar').terminals[0].id,
    terminalTo: getDestination('dod').terminals[0].id, passengers: 1, tripType: 'oneway'
  };
  const fromLabel = root.querySelector('#from-label');
  const fromTerminal = root.querySelector('#from-terminal');
  const toLabel = root.querySelector('#to-label');
  const toTerminal = root.querySelector('#to-terminal');

  function updateLabels() {
    fromLabel.textContent = cityName(state.from);
    toLabel.textContent = cityName(state.to);
    const tFrom = getDestination(state.from).terminals.find((x) => x.id === state.terminalFrom);
    const tTo = getDestination(state.to).terminals.find((x) => x.id === state.terminalTo);
    fromTerminal.textContent = tFrom?.name || '—';
    toTerminal.textContent = tTo?.name || '—';
  }

  function renderRecent() {
    const container = root.querySelector('#recent-searches');
    const recent = getRecentSearches(4);
    const suggestions = smartSuggestions(3);
    const ids = [...new Set([...recent.map((r) => r.to), ...suggestions.map((s) => s.id)])].slice(0, 5);
    if (!ids.length) { container.innerHTML = `<span>${esc(t('home.viewAll'))}: ${esc(t('nav.routes'))}</span>`; return; }
    container.innerHTML = `<span>${icon('clock')}${esc(t('search.recent'))}</span>${ids.map((id) => `<button type="button" class="recent-chip" data-recent="${id}">${esc(cityName(id))}</button>`).join('')}`;
    container.querySelectorAll('[data-recent]').forEach((btn) => btn.addEventListener('click', () => {
      if (btn.dataset.recent === state.from) return;
      state.to = btn.dataset.recent;
      state.terminalTo = getDestination(state.to).terminals[0].id;
      updateLabels();
    }));
  }

  function openCityPicker(which) {
    const modal = openModal({
      title: t(which === 'from' ? 'search.from' : 'search.to'),
      size: 'small',
      body: `<div class="city-search">${icon('search')}<input type="search" id="city-query" placeholder="${esc(t('search.selectCity'))}" aria-label="${esc(t('search.selectCity'))}"></div><div class="city-list" id="city-list"></div>`
    });
    const list = modal?.element.querySelector('#city-list');
    const input = modal?.element.querySelector('#city-query');
    if (!list || !input) return;
    const draw = () => {
      const q = input.value.toLowerCase().trim();
      const cities = DESTINATIONS.filter((c) => !q || `${c.name} ${c.nameSw} ${c.region} ${c.nameSwRegion} ${c.terminals.flatMap((t) => [t.name, t.nameSw]).join(' ')}`.toLowerCase().includes(q));
      list.innerHTML = cities.length ? cities.map((c) => `<button type="button" class="city-option" data-city="${c.id}"><span class="city-pin">${icon('mapPin')}</span><span><strong>${esc(localized(c, 'name'))}</strong><small>${esc(language() === 'sw' ? c.nameSwRegion : c.region)} · ${c.terminals.length} ${esc(t('ticket.departureTerminal').toLowerCase())}</small></span><span class="chev">${icon('chevronRight')}</span></button>`).join('')
        : `<p class="text-muted text-center">${esc(t('common.none'))}</p>`;
      list.querySelectorAll('[data-city]').forEach((btn) => btn.addEventListener('click', () => openTerminalPicker(which, btn.dataset.city)));
    };
    input.addEventListener('input', draw);
    draw();
    setTimeout(() => input.focus(), 30);
  }

  function openTerminalPicker(which, cityId) {
    const city = getDestination(cityId);
    const modal = openModal({
      title: `${localized(city, 'name')} — ${t('ticket.departureTerminal')}`,
      size: 'small',
      body: `<p class="hint mb-4">${esc(t('search.selectCity'))}</p><div class="terminal-list">${city.terminals.map((terminal) => `<button type="button" class="terminal-option ${state[`terminal${which === 'from' ? 'From' : 'To'}`] === terminal.id ? 'active' : ''}" data-terminal="${terminal.id}">${icon('bus')}<span><strong>${esc(localized(terminal, 'name'))}</strong><small>${esc(terminal.address)}</small></span></button>`).join('')}</div>`,
      foot: `<button type="button" class="btn btn-outline" data-back>${esc(t('common.back'))}</button>`
    });
    modal?.element.querySelector('[data-back]').addEventListener('click', () => openCityPicker(which));
    modal?.element.querySelectorAll('[data-terminal]').forEach((btn) => btn.addEventListener('click', () => {
      state[which] = cityId;
      state[`terminal${which === 'from' ? 'From' : 'To'}`] = btn.dataset.terminal;
      closeModal(true);
      updateLabels();
    }));
  }

  root.querySelectorAll('[data-pick]').forEach((btn) => btn.addEventListener('click', () => openCityPicker(btn.dataset.pick)));
  root.querySelector('#swap-btn').addEventListener('click', () => {
    [state.from, state.to] = [state.to, state.from];
    [state.terminalFrom, state.terminalTo] = [state.terminalTo, state.terminalFrom];
    updateLabels();
    root.querySelector('#swap-btn').animate?.([{ transform: 'rotate(0)' }, { transform: 'rotate(180deg)' }], { duration: 280 });
  });
  root.querySelectorAll('[data-step]').forEach((btn) => btn.addEventListener('click', () => {
    state.passengers = Math.max(1, Math.min(6, state.passengers + Number(btn.dataset.step)));
    root.querySelector('#passenger-count').textContent = String(state.passengers);
  }));
  root.querySelectorAll('[data-trip]').forEach((btn) => btn.addEventListener('click', () => {
    state.tripType = btn.dataset.trip;
    root.querySelectorAll('[data-trip]').forEach((b) => b.classList.toggle('active', b === btn));
    root.querySelector('#return-field').style.display = state.tripType === 'return' ? '' : 'none';
  }));
  root.querySelector('#hero-search').addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.from === state.to) { toast(t('search.swap'), 'warning'); return; }
    const date = root.querySelector('#depart-date').value || todayISO(1);
    navigate(`#/search?from=${state.from}&to=${state.to}&date=${date}&passengers=${state.passengers}&tf=${state.terminalFrom}&tt=${state.terminalTo}`);
  });
  root.querySelectorAll('[data-dest]').forEach((btn) => btn.addEventListener('click', () => {
    const id = btn.dataset.dest;
    if (id === 'dar') { navigate('#/search?from=dar&to=dod'); return; }
    navigate(`#/search?from=dar&to=${id}`);
  }));
  root.querySelectorAll('[data-route]').forEach((btn) => btn.addEventListener('click', () => {
    const [from, to] = btn.dataset.route.split('|');
    navigate(`#/search?from=${from}&to=${to}`);
  }));
  root.querySelectorAll('[data-operator]').forEach((btn) => btn.addEventListener('click', () => navigate(`#/search?op=${btn.dataset.operator}`)));
  root.querySelectorAll('[data-faq]').forEach((btn) => btn.addEventListener('click', () => btn.closest('.faq-item').classList.toggle('open')));

  const calc = () => {
    const from = root.querySelector('#calc-from').value;
    const to = root.querySelector('#calc-to').value;
    const category = getCategory(root.querySelector('#calc-category').value);
    const passengers = Math.max(1, Math.min(6, Number(root.querySelector('#calc-passengers').value) || 1));
    const route = getRoute(from, to);
    if (!route) return;
    const fare = Math.round(route.price * category.multiplier) * passengers;
    const fee = 1500 * passengers;
    root.querySelector('#calc-fare').textContent = formatTZS(fare);
    root.querySelector('#calc-fee').textContent = formatTZS(fee);
    root.querySelector('#calc-total').textContent = formatTZS(fare + fee);
  };
  root.querySelectorAll('#calc-from, #calc-to, #calc-category, #calc-passengers').forEach((el) => el.addEventListener('input', calc));
  root.querySelector('#calc-search').addEventListener('click', () => {
    navigate(`#/search?from=${root.querySelector('#calc-from').value}&to=${root.querySelector('#calc-to').value}`);
  });
  calc();
  updateLabels();
  renderRecent();
  revealOnScroll(root);
}
