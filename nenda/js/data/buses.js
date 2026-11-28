/**
 * Bus schedules, seat maps and fare rules.
 * Everything is deterministic for a given route/date so results stay stable
 * across reloads — bookings layer their own locally stored occupied seats on top.
 */
import { OPERATORS, BUS_CATEGORIES, CATEGORY_MAP, AMENITIES, getOperator, getCategory, SERVICE_FEE_TZS } from './operators.js';
import { getRoute, addMinutes } from './routes.js';
import { language } from '../i18n.js';

export const SEAT_ROWS = 11;
export const SEAT_COLUMNS = ['A', 'B', 'C', 'D'];

export const BUS_TYPES = [
  { id: 'city', name: 'Intercity coach', seats: 44, body: 'coach' },
  { id: 'luxury', name: 'Luxury coach', seats: 40, body: 'luxury' },
  { id: 'sleeper', name: 'Sleeper coach', seats: 36, body: 'sleeper' }
];

export function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function roundTo(value, step) {
  return Math.round(value / step) * step;
}

export function generateDepartures(from, to, date) {
  const route = getRoute(from, to);
  if (!route || !date) return [];
  const seed = hashString(`${from}|${to}|${date}`);
  const rand = seededRandom(seed);
  const departures = [];
  const count = 7 + Math.floor(rand() * 3);
  const baseTimes = ['05:30', '06:45', '08:00', '09:30', '11:00', '13:00', '15:00', '17:30', '19:30', '21:30'];

  for (let i = 0; i < count; i += 1) {
    const r = seededRandom(hashString(`${seed}-${i}`));
    const operator = OPERATORS[Math.floor(r() * OPERATORS.length)];
    const category = BUS_CATEGORIES[Math.floor(r() * BUS_CATEGORIES.length)];
    const busType = category.id === 'sleeper' ? BUS_TYPES[2] : category.id === 'premium' ? BUS_TYPES[1] : BUS_TYPES[0];
    const depart = baseTimes[i % baseTimes.length];
    const duration = route.minutes + Math.round((r() - 0.5) * 40);
    const price = roundTo(route.price * category.multiplier * (0.92 + r() * 0.18), 500);
    const amenityCount = category.id === 'economy' ? 3 : category.id === 'standard' ? 5 : 7;
    const amenities = AMENITIES.slice(0, amenityCount).map((a) => a.id);
    if (category.id === 'premium' || category.id === 'sleeper') {
      if (!amenities.includes('blanket')) amenities.push('blanket');
    }
    const occupancy = 6 + Math.floor(r() * Math.min(24, busType.seats - 12));
    departures.push({
      id: `trip-${from}-${to}-${date.replaceAll('-', '')}-${i + 1}`,
      from, to, date, operatorId: operator.id, categoryId: category.id,
      busTypeId: busType.id, busNumber: `${operator.id.slice(0, 3).toUpperCase()}-${String(100 + Math.floor(r() * 899))}`,
      depart, arrive: addMinutes(depart, duration), duration,
      price, seatsTotal: busType.seats, baseOccupancy: occupancy,
      seatsAvailable: busType.seats - occupancy,
      amenities, rating: Math.round((operator.rating + (r() - 0.5) * 0.4) * 10) / 10,
      routeKm: route.km, via: route.via
    });
  }
  return departures.sort((a, b) => a.depart.localeCompare(b.depart));
}

export function getTripById(id, from, to, date) {
  return generateDepartures(from, to, date).find((trip) => trip.id === id) || null;
}

/** Occupied seats implied by simulated demand — stable per trip. */
export function baseOccupiedSeats(trip) {
  const rand = seededRandom(hashString(`${trip.id}-seats`));
  const all = buildSeatIds(trip.seatsTotal);
  const shuffled = all.slice().sort(() => rand() - 0.5);
  return shuffled.slice(0, Math.min(trip.baseOccupancy, all.length));
}

export function buildSeatIds(total = 44) {
  const ids = [];
  for (let row = 1; row <= SEAT_ROWS; row += 1) {
    for (const col of SEAT_COLUMNS) {
      if (ids.length >= total) return ids;
      ids.push(`${row}${col}`);
    }
  }
  return ids;
}

export function isPremiumSeat(seatId) {
  const row = parseInt(seatId, 10);
  return row <= 2;
}

export function seatPrice(trip, seatId) {
  const base = trip.price;
  if (trip.categoryId === 'sleeper') return roundTo(base * (isPremiumSeat(seatId) ? 1.08 : 1), 500);
  return isPremiumSeat(seatId) ? roundTo(base * 1.12, 500) : base;
}

export function fareBreakdown(trip, seatIds, currencyLabel = 'TZS') {
  const seats = seatIds.map((id) => ({ id, price: seatPrice(trip, id) }));
  const fare = seats.reduce((sum, s) => sum + s.price, 0);
  const fee = SERVICE_FEE_TZS * seats.length;
  return {
    seats, fare, fee, total: fare + fee, currency: currencyLabel,
    label: `${seats.length} ${seats.length === 1 ? 'passenger' : 'passengers'}`
  };
}

export function tripOperator(trip) {
  return getOperator(trip.operatorId);
}

export function tripCategory(trip) {
  return getCategory(trip.categoryId);
}

export function amenityName(id, lang = language()) {
  const amenity = AMENITIES.find((a) => a.id === id);
  return amenity ? (lang === 'sw' ? amenity.nameSw : amenity.name) : id;
}

export function departureBucket(time) {
  const hour = Number(time.split(':')[0]);
  if (hour < 9) return 'morning';
  if (hour < 14) return 'midday';
  if (hour < 18) return 'afternoon';
  return 'evening';
}

export const DEPARTURE_BUCKETS = [
  { id: 'early', label: 'Before 06:00', labelSw: 'Kabla ya 06:00' },
  { id: 'morning', label: '06:00 – 09:00', labelSw: '06:00 – 09:00' },
  { id: 'midday', label: '09:00 – 14:00', labelSw: '09:00 – 14:00' },
  { id: 'afternoon', label: '14:00 – 18:00', labelSw: '14:00 – 18:00' },
  { id: 'evening', label: 'After 18:00', labelSw: 'Baada ya 18:00' }
];

export function bucketOf(time) {
  const hour = Number(time.split(':')[0]);
  if (hour < 6) return 'early';
  if (hour < 9) return 'morning';
  if (hour < 14) return 'midday';
  if (hour < 18) return 'afternoon';
  return 'evening';
}
