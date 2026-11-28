/** Search + filter + sort service for locally generated schedules. */
import { generateDepartures, bucketOf, getTripById } from '../data/buses.js';
import { OPERATORS } from '../data/operators.js';
import { addRecentSearch } from './storage.js';

export const DEFAULT_FILTERS = {
  minPrice: 0,
  maxPrice: 100000,
  times: [],
  operators: [],
  categories: [],
  minSeats: 1,
  sort: 'departure'
};

export function runSearch({ from, to, date, passengers = 1, remember = true }) {
  if (!from || !to || !date || from === to) return [];
  const trips = generateDepartures(from, to, date).filter((trip) => trip.seatsAvailable >= passengers);
  if (remember) addRecentSearch({ from, to, date, passengers });
  return trips;
}

export function applyFilters(trips, filters = DEFAULT_FILTERS) {
  const f = { ...DEFAULT_FILTERS, ...filters };
  return trips.filter((trip) => {
    if (trip.price < f.minPrice || trip.price > f.maxPrice) return false;
    if (f.times.length && !f.times.includes(bucketOf(trip.depart))) return false;
    if (f.operators.length && !f.operators.includes(trip.operatorId)) return false;
    if (f.categories.length && !f.categories.includes(trip.categoryId)) return false;
    if (trip.seatsAvailable < f.minSeats) return false;
    return true;
  });
}

export function sortTrips(trips, sort = 'departure') {
  const list = trips.slice();
  switch (sort) {
    case 'price-asc': return list.sort((a, b) => a.price - b.price);
    case 'price-desc': return list.sort((a, b) => b.price - a.price);
    case 'duration': return list.sort((a, b) => a.duration - b.duration);
    case 'rating': return list.sort((a, b) => b.rating - a.rating);
    case 'seats': return list.sort((a, b) => b.seatsAvailable - a.seatsAvailable);
    case 'arrival': return list.sort((a, b) => a.arrive.localeCompare(b.arrive));
    case 'departure':
    default: return list.sort((a, b) => a.depart.localeCompare(b.depart));
  }
}

export function priceBounds(trips) {
  if (!trips.length) return { min: 0, max: 100000 };
  const prices = trips.map((t) => t.price);
  return {
    min: Math.floor(Math.min(...prices) / 1000) * 1000,
    max: Math.ceil(Math.max(...prices) / 1000) * 1000
  };
}

export function availableOperators(trips) {
  const ids = new Set(trips.map((t) => t.operatorId));
  return OPERATORS.filter((o) => ids.has(o.id));
}

export function tripFromQuery(params) {
  const id = params.get('bus') || '';
  const from = params.get('from') || '';
  const to = params.get('to') || '';
  const date = params.get('date') || '';
  const trip = getTripById(id, from, to, date);
  return trip ? { trip, from, to, date, passengers: Math.max(1, Math.min(6, Number(params.get('passengers')) || 1)) } : null;
}
