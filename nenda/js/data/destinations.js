/**
 * NENDA destination dataset.
 * All cities and terminals live here — never hardcoded into page templates.
 * Coordinates are approximate city centres used only by the local map simulation.
 */
import { language } from '../i18n.js';

export const DESTINATIONS = [
  {
    id: 'dar', name: 'Dar es Salaam', nameSw: 'Dar es Salaam', region: 'Coastal', nameSwRegion: 'Pwani',
    lat: -6.7924, lng: 39.2083, popular: true, hub: true,
    tagline: 'Gateway to the coast', taglineSw: 'Lango la pwani',
    palette: ['#1d4ed8', '#38bdf8', '#fde68a'],
    terminals: [
      { id: 'dar-ubungo', name: 'Ubungo Bus Terminal', nameSw: 'Kituo cha Mabasi Ubungo', address: 'Ubungo, Dar es Salaam' },
      { id: 'dar-morogoro', name: 'Morogoro Bus Terminal', nameSw: 'Kituo cha Mabasi Morogoro', address: 'Morogoro Road, Dar es Salaam' },
      { id: 'dar-kigamboni', name: 'Kigamboni Ferry Terminal', nameSw: 'Kituo cha Kigamboni', address: 'Kigamboni, Dar es Salaam' }
    ]
  },
  {
    id: 'dod', name: 'Dodoma', nameSw: 'Dodoma', region: 'Central', nameSwRegion: 'Kati',
    lat: -6.1630, lng: 35.7516, popular: true, hub: true,
    tagline: 'The nation’s capital', taglineSw: 'Mji mkuu wa taifa',
    palette: ['#4338ca', '#818cf8', '#fcd34d'],
    terminals: [
      { id: 'dod-main', name: 'Dodoma Main Bus Terminal', nameSw: 'Kituo Kikuu cha Mabasi Dodoma', address: 'Central Dodoma' },
      { id: 'dod-kikuyu', name: 'Kikuyu Bus Stand', nameSw: 'Kituo cha Kikuyu', address: 'Kikuyu, Dodoma' }
    ]
  },
  {
    id: 'aru', name: 'Arusha', nameSw: 'Arusha', region: 'Northern', nameSwRegion: 'Kaskazini',
    lat: -3.3869, lng: 36.6830, popular: true, hub: true,
    tagline: 'Safari capital', taglineSw: 'Mji mkuu wa safari',
    palette: ['#047857', '#34d399', '#fde68a'],
    terminals: [
      { id: 'aru-main', name: 'Arusha Main Bus Terminal', nameSw: 'Kituo Kikuu cha Mabasi Arusha', address: 'Station Road, Arusha' },
      { id: 'aru-moshono', name: 'Moshono Bus Terminal', nameSw: 'Kituo cha Moshono', address: 'Moshono, Arusha' }
    ]
  },
  {
    id: 'mwa', name: 'Mwanza', nameSw: 'Mwanza', region: 'Lake Victoria', nameSwRegion: 'Ziwa Victoria',
    lat: -2.5164, lng: 32.9378, popular: true, hub: true,
    tagline: 'Rock city by the lake', taglineSw: 'Mji wa mawe karibu na ziwa',
    palette: ['#0e7490', '#22d3ee', '#fecaca'],
    terminals: [
      { id: 'mwa-main', name: 'Mwanza Main Bus Terminal', nameSw: 'Kituo Kikuu cha Mabasi Mwanza', address: 'Nyerere Road, Mwanza' },
      { id: 'mwa-igongo', name: 'Igoto Bus Terminal', nameSw: 'Kituo cha Igoto', address: 'Igoto, Mwanza' }
    ]
  },
  {
    id: 'mbe', name: 'Mbeya', nameSw: 'Mbeya', region: 'Southern Highlands', nameSwRegion: 'Nyanda za Juu Kusini',
    lat: -8.9014, lng: 33.4536, popular: true,
    tagline: 'Gateway to the south', taglineSw: 'Lango la kusini',
    palette: ['#7c3aed', '#c4b5fd', '#fde68a'],
    terminals: [{ id: 'mbe-main', name: 'Mbeya Main Bus Terminal', nameSw: 'Kituo Kikuu cha Mabasi Mbeya', address: 'Mbeya City' }]
  },
  {
    id: 'mor', name: 'Morogoro', nameSw: 'Morogoro', region: 'Eastern', nameSwRegion: 'Mashariki',
    lat: -6.8246, lng: 37.6624, popular: true,
    tagline: 'Home of the Ulugurus', taglineSw: 'Nyumbani ya Uluguru',
    palette: ['#15803d', '#86efac', '#fef08a'],
    terminals: [{ id: 'mor-main', name: 'Morogoro Bus Terminal', nameSw: 'Kituo cha Mabasi Morogoro', address: 'Morogoro City' }]
  },
  {
    id: 'iri', name: 'Iringa', nameSw: 'Iringa', region: 'Southern Highlands', nameSwRegion: 'Nyanda za Juu Kusini',
    lat: -7.7755, lng: 35.7882, popular: false,
    tagline: 'Historic highland town', taglineSw: 'Mji wa kihistoria wa milimani',
    palette: ['#b45309', '#fbbf24', '#bbf7d0'],
    terminals: [{ id: 'iri-main', name: 'Iringa Bus Terminal', nameSw: 'Kituo cha Mabasi Iringa', address: 'Iringa City' }]
  },
  {
    id: 'tan', name: 'Tanga', nameSw: 'Tanga', region: 'North Coast', nameSwRegion: 'Pwani Kaskazini',
    lat: -5.0709, lng: 39.1028, popular: false,
    tagline: 'Historic port city', taglineSw: 'Mji wa bandari ya kale',
    palette: ['#0369a1', '#7dd3fc', '#fde68a'],
    terminals: [{ id: 'tan-main', name: 'Tanga Bus Terminal', nameSw: 'Kituo cha Mabasi Tanga', address: 'Tanga City' }]
  },
  {
    id: 'mos', name: 'Moshi', nameSw: 'Moshi', region: 'Northern', nameSwRegion: 'Kaskazini',
    lat: -3.1537, lng: 37.2680, popular: true,
    tagline: 'At the foot of Kilimanjaro', taglineSw: 'Chini ya Kilimanjaro',
    palette: ['#0f766e', '#5eead4', '#fbcfe8'],
    terminals: [{ id: 'mos-main', name: 'Moshi Bus Terminal', nameSw: 'Kituo cha Mabasi Moshi', address: 'Moshi Town' }]
  },
  {
    id: 'sin', name: 'Singida', nameSw: 'Singida', region: 'Central', nameSwRegion: 'Kati',
    lat: -4.8146, lng: 34.7765, popular: false,
    tagline: 'Land of lakes', taglineSw: 'Nchi ya maziwa',
    palette: ['#a16207', '#fde047', '#bfdbfe'],
    terminals: [{ id: 'sin-main', name: 'Singida Bus Terminal', nameSw: 'Kituo cha Mabasi Singida', address: 'Singida Town' }]
  },
  {
    id: 'tab', name: 'Tabora', nameSw: 'Tabora', region: 'Western', nameSwRegion: 'Magharibi',
    lat: -5.1028, lng: 32.8028, popular: false,
    tagline: 'Historic trading post', taglineSw: 'Kituo cha biashara cha kale',
    palette: ['#9a3412', '#fdba74', '#fed7aa'],
    terminals: [{ id: 'tab-main', name: 'Tabora Bus Terminal', nameSw: 'Kituo cha Mabasi Tabora', address: 'Tabora Town' }]
  },
  {
    id: 'shi', name: 'Shinyanga', nameSw: 'Shinyanga', region: 'Northwest', nameSwRegion: 'Kaskazini Magharibi',
    lat: -3.6645, lng: 34.8420, popular: false,
    tagline: 'Mining heritage', taglineSw: 'Urithi wa madini',
    palette: ['#7e22ce', '#d8b4fe', '#fde68a'],
    terminals: [{ id: 'shi-main', name: 'Shinyanga Bus Terminal', nameSw: 'Kituo cha Mabasi Shinyanga', address: 'Shinyanga Town' }]
  },
  {
    id: 'kig', name: 'Kigoma', nameSw: 'Kigoma', region: 'Lake Tanganyika', nameSwRegion: 'Ziwa Tanganyika',
    lat: -4.8830, lng: 29.6400, popular: false,
    tagline: 'Gateway to Lake Tanganyika', taglineSw: 'Lango la Ziwa Tanganyika',
    palette: ['#1e40af', '#93c5fd', '#fecdd3'],
    terminals: [{ id: 'kig-main', name: 'Kigoma Bus Terminal', nameSw: 'Kituo cha Mabasi Kigoma', address: 'Kigoma Town' }]
  },
  {
    id: 'son', name: 'Songea', nameSw: 'Songea', region: 'Southern', nameSwRegion: 'Kusini',
    lat: -10.6809, lng: 35.6536, popular: false,
    tagline: 'Heart of Ruvuma', taglineSw: 'Moyo wa Ruvuma',
    palette: ['#166534', '#86efac', '#fef3c7'],
    terminals: [{ id: 'son-main', name: 'Songea Bus Terminal', nameSw: 'Kituo cha Mabasi Songea', address: 'Songea Town' }]
  },
  {
    id: 'lin', name: 'Lindi', nameSw: 'Lindi', region: 'South Coast', nameSwRegion: 'Pwani Kusini',
    lat: -9.7144, lng: 39.7048, popular: false,
    tagline: 'Quiet coastal gem', taglineSw: 'Lulu ya pwani tulivu',
    palette: ['#0891b2', '#67e8f9', '#fde68a'],
    terminals: [{ id: 'lin-main', name: 'Lindi Bus Terminal', nameSw: 'Kituo cha Mabasi Lindi', address: 'Lindi Town' }]
  },
  {
    id: 'mtw', name: 'Mtwara', nameSw: 'Mtwara', region: 'South Coast', nameSwRegion: 'Pwani Kusini',
    lat: -10.2687, lng: 40.1820, popular: false,
    tagline: 'Southern port town', taglineSw: 'Mji wa bandari kusini',
    palette: ['#be123c', '#fda4af', '#fed7aa'],
    terminals: [{ id: 'mtw-main', name: 'Mtwara Bus Terminal', nameSw: 'Kituo cha Mabasi Mtwara', address: 'Mtwara Town' }]
  },
  {
    id: 'buk', name: 'Bukoba', nameSw: 'Bukoba', region: 'Lake Victoria', nameSwRegion: 'Ziwa Victoria',
    lat: -1.3545, lng: 31.8124, popular: false,
    tagline: 'Green hills by the lake', taglineSw: 'Vilima vya kijani karibu na ziwa',
    palette: ['#4d7c0f', '#a3e635', '#fef08a'],
    terminals: [{ id: 'buk-main', name: 'Bukoba Bus Terminal', nameSw: 'Kituo cha Mabasi Bukoba', address: 'Bukoba Town' }]
  },
  {
    id: 'sum', name: 'Sumbawanga', nameSw: 'Sumbawanga', region: 'Western Highlands', nameSwRegion: 'Nyanda za Juu Magharibi',
    lat: -7.9636, lng: 31.6111, popular: false,
    tagline: 'Highland gateway', taglineSw: 'Lango la nyanda za juu',
    palette: ['#6d28d9', '#c4b5fd', '#fbcfe8'],
    terminals: [{ id: 'sum-main', name: 'Sumbawanga Bus Terminal', nameSw: 'Kituo cha Mabasi Sumbawanga', address: 'Sumbawanga Town' }]
  }
];

export const DESTINATION_MAP = Object.fromEntries(DESTINATIONS.map((d) => [d.id, d]));

export function getDestination(id) {
  return DESTINATION_MAP[id] || null;
}

export function getTerminal(terminalId) {
  for (const city of DESTINATIONS) {
    const terminal = city.terminals.find((t) => t.id === terminalId);
    if (terminal) return { ...terminal, city };
  }
  return null;
}

export function terminalLabel(terminalId, lang = language()) {
  const terminal = getTerminal(terminalId);
  if (!terminal) return '—';
  return lang === 'sw' ? (terminal.nameSw || terminal.name) : terminal.name;
}

export function cityName(id, lang = language()) {
  const city = getDestination(id);
  if (!city) return '—';
  return lang === 'sw' ? (city.nameSw || city.name) : city.name;
}

export function searchDestinations(query = '', lang = language()) {
  const q = query.trim().toLowerCase();
  if (!q) return DESTINATIONS;
  return DESTINATIONS.filter((city) => {
    const haystack = [city.name, city.nameSw, city.region, city.nameSwRegion, ...city.terminals.flatMap((t) => [t.name, t.nameSw, t.address])].join(' ').toLowerCase();
    return haystack.includes(q);
  });
}

export function searchTerminals(query = '', cityId = null) {
  const q = query.trim().toLowerCase();
  const out = [];
  for (const city of DESTINATIONS) {
    if (cityId && city.id !== cityId) continue;
    for (const terminal of city.terminals) {
      if (!q || `${terminal.name} ${terminal.nameSw} ${terminal.address} ${city.name}`.toLowerCase().includes(q)) {
        out.push({ ...terminal, city });
      }
    }
  }
  return out;
}
