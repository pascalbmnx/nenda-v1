/** Route dataset and route helpers. Distances are approximate road kilometres. */
import { DESTINATION_MAP, getDestination } from './destinations.js';

const CURATED = [
  { from: 'dar', to: 'dod', km: 320, minutes: 390, price: 18000, via: ['mor'], popular: true },
  { from: 'dar', to: 'mor', km: 210, minutes: 255, price: 12000, via: [], popular: true },
  { from: 'dar', to: 'aru', km: 650, minutes: 660, price: 34000, via: ['mor', 'dod'], popular: true },
  { from: 'dar', to: 'mwa', km: 980, minutes: 1020, price: 48000, via: ['dod', 'sin'], popular: true },
  { from: 'dar', to: 'mbe', km: 870, minutes: 930, price: 42000, via: ['mor', 'iri'], popular: true },
  { from: 'dar', to: 'iri', km: 540, minutes: 600, price: 27000, via: ['mor'], popular: true },
  { from: 'dar', to: 'tan', km: 370, minutes: 420, price: 20000, via: [], popular: false },
  { from: 'dar', to: 'mos', km: 710, minutes: 720, price: 37000, via: ['mor', 'aru'], popular: true },
  { from: 'aru', to: 'mos', km: 90, minutes: 110, price: 7000, via: [], popular: true },
  { from: 'aru', to: 'mwa', km: 780, minutes: 840, price: 40000, via: ['sin', 'shi'], popular: false },
  { from: 'dod', to: 'aru', km: 440, minutes: 480, price: 25000, via: ['sin'], popular: true },
  { from: 'dod', to: 'mwa', km: 700, minutes: 760, price: 35000, via: ['sin'], popular: true },
  { from: 'dod', to: 'mbe', km: 730, minutes: 810, price: 36000, via: ['iri'], popular: false },
  { from: 'mwa', to: 'buk', km: 250, minutes: 330, price: 16000, via: [], popular: true },
  { from: 'mwa', to: 'kig', km: 760, minutes: 900, price: 40000, via: ['tab'], popular: false },
  { from: 'mbe', to: 'sum', km: 420, minutes: 510, price: 24000, via: [], popular: false },
  { from: 'mbe', to: 'son', km: 540, minutes: 620, price: 29000, via: [], popular: false },
  { from: 'dar', to: 'lin', km: 450, minutes: 540, price: 24000, via: [], popular: false },
  { from: 'dar', to: 'mtw', km: 560, minutes: 630, price: 28000, via: ['lin'], popular: false },
  { from: 'mor', to: 'iri', km: 330, minutes: 360, price: 19000, via: [], popular: false },
  { from: 'iri', to: 'son', km: 510, minutes: 590, price: 27000, via: [], popular: false },
  { from: 'sin', to: 'shi', km: 320, minutes: 380, price: 19000, via: [], popular: false },
  { from: 'tab', to: 'kig', km: 480, minutes: 570, price: 27000, via: [], popular: false },
  { from: 'aru', to: 'tan', km: 480, minutes: 540, price: 26000, via: ['mos'], popular: false }
];

function haversine(a, b) {
  const R = 6371;
  const toRad = (v) => (v * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

const lookup = new Map();

for (const route of CURATED) {
  lookup.set(`${route.from}|${route.to}`, route);
  const reverse = { ...route, from: route.to, to: route.from, via: [...route.via].reverse() };
  lookup.set(`${reverse.from}|${reverse.to}`, reverse);
}

export const ROUTES = [...lookup.values()].map((route, i) => ({ ...route, id: `route-${String(i + 1).padStart(2, '0')}` }));

export function getRoute(fromId, toId) {
  if (!fromId || !toId || fromId === toId) return null;
  const key = `${fromId}|${toId}`;
  if (lookup.has(key)) return lookup.get(key);
  const from = getDestination(fromId);
  const to = getDestination(toId);
  if (!from || !to) return null;
  const km = Math.round((haversine(from, to) * 1.29) / 10) * 10;
  const minutes = Math.round((km / 68) * 60 / 5) * 5;
  const price = Math.round((km * 52) / 500) * 500;
  return { id: `auto-${fromId}-${toId}`, from: fromId, to: toId, km, minutes, price, via: [], popular: false, generated: true };
}

export function popularRoutes(limit = 8) {
  return ROUTES.filter((r) => r.popular && DESTINATION_MAP[r.from] && DESTINATION_MAP[r.to]).slice(0, limit);
}

export function routesFrom(cityId, limit = 6) {
  return ROUTES.filter((r) => r.from === cityId).sort((a, b) => Number(b.popular) - Number(a.popular)).slice(0, limit);
}

export function formatDuration(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${m ? `${m}m` : ''}`.trim() : `${m}m`;
}

export function addMinutes(timeString, minutes) {
  const [h, m] = timeString.split(':').map(Number);
  const total = (h * 60 + m + minutes) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}
