/**
 * Local persistence layer.
 * LocalStorage: preferences, profile, small lists and lightweight records.
 * IndexedDB: tickets and structured offline records (with a safe LocalStorage fallback).
 * Swapping this module for a REST client later does not require page rewrites.
 */

const KEYS = {
  preferences: 'nenda:preferences',
  profile: 'nenda:profile',
  recent: 'nenda:recent-searches',
  saved: 'nenda:saved-destinations',
  notifications: 'nenda:notifications',
  checklist: 'nenda:checklist',
  occupied: 'nenda:occupied-seats',
  messages: 'nenda:support-messages',
  tracking: 'nenda:tracking-state',
  ticketsFallback: 'nenda:tickets-fallback'
};

const DEFAULT_PREFERENCES = {
  theme: 'light',
  language: 'en',
  currency: 'TZS',
  reducedMotion: false,
  notifyPromotions: true,
  notifyJourney: true,
  cashAtTerminal: false
};

const DEFAULT_PROFILE = {
  name: '',
  phone: '',
  email: '',
  gender: '',
  city: 'dar'
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return structuredClone(fallback);
    const value = JSON.parse(raw);
    return value ?? structuredClone(fallback);
  } catch (e) {
    return structuredClone(fallback);
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    return false;
  }
}

/* ---------------- Preferences & profile ---------------- */

export function getPreferences() {
  return { ...DEFAULT_PREFERENCES, ...readJSON(KEYS.preferences, {}) };
}

export function savePreferences(patch) {
  const next = { ...getPreferences(), ...patch };
  writeJSON(KEYS.preferences, next);
  return next;
}

export function getProfile() {
  return { ...DEFAULT_PROFILE, ...readJSON(KEYS.profile, {}) };
}

export function saveProfile(patch) {
  const next = { ...getProfile(), ...patch };
  writeJSON(KEYS.profile, next);
  return next;
}

/* ---------------- Recent searches ---------------- */

export function getRecentSearches(limit = 8) {
  const list = readJSON(KEYS.recent, []);
  return Array.isArray(list) ? list.slice(0, limit) : [];
}

export function addRecentSearch(search) {
  if (!search || !search.from || !search.to) return getRecentSearches();
  const entry = { ...search, id: `${search.from}-${search.to}-${Date.now()}`, searchedAt: Date.now() };
  const list = getRecentSearches(20).filter((item) => !(item.from === search.from && item.to === search.to));
  writeJSON(KEYS.recent, [entry, ...list].slice(0, 20));
  return getRecentSearches();
}

export function clearRecentSearches() {
  writeJSON(KEYS.recent, []);
}

/** Suggest destinations from recent local search history. */
export function smartSuggestions(limit = 4) {
  const recent = getRecentSearches(20);
  const counts = new Map();
  for (const item of recent) {
    counts.set(item.to, (counts.get(item.to) || 0) + 1);
    counts.set(item.from, (counts.get(item.from) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([id, count]) => ({ id, count }));
}

/* ---------------- Saved destinations ---------------- */

export function getSavedDestinations() {
  const list = readJSON(KEYS.saved, []);
  return Array.isArray(list) ? list : [];
}

export function toggleSavedDestination(route) {
  const list = getSavedDestinations();
  const exists = list.find((r) => r.from === route.from && r.to === route.to);
  const next = exists
    ? list.filter((r) => r !== exists)
    : [{ ...route, id: `saved-${route.from}-${route.to}-${Date.now()}` }, ...list];
  writeJSON(KEYS.saved, next);
  return { saved: !exists, list: next };
}

export function isDestinationSaved(from, to) {
  return getSavedDestinations().some((r) => r.from === from && r.to === to);
}

/* ---------------- Notifications ---------------- */

export function getNotifications() {
  const list = readJSON(KEYS.notifications, []);
  return Array.isArray(list) ? list : [];
}

export function pushNotification(notification) {
  const entry = { id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, createdAt: Date.now(), read: false, ...notification };
  writeJSON(KEYS.notifications, [entry, ...getNotifications()].slice(0, 30));
  return entry;
}

export function markNotificationRead(id) {
  writeJSON(KEYS.notifications, getNotifications().map((n) => (n.id === id ? { ...n, read: true } : n)));
}

export function markAllNotificationsRead() {
  writeJSON(KEYS.notifications, getNotifications().map((n) => ({ ...n, read: true })));
}

export function clearNotifications() {
  writeJSON(KEYS.notifications, []);
}

/* ---------------- Checklist & support ---------------- */

export function getChecklist() {
  return readJSON(KEYS.checklist, {});
}

export function setChecklistItem(id, checked) {
  const state = getChecklist();
  state[id] = Boolean(checked);
  writeJSON(KEYS.checklist, state);
  return state;
}

export function getSupportMessages() {
  const list = readJSON(KEYS.messages, []);
  return Array.isArray(list) ? list : [];
}

export function addSupportMessage(message) {
  const entry = { id: `msg-${Date.now()}`, createdAt: Date.now(), status: 'saved-locally', ...message };
  writeJSON(KEYS.messages, [entry, ...getSupportMessages()].slice(0, 40));
  return entry;
}

/* ---------------- Locally stored seats ---------------- */

export function getLocalOccupiedSeats(tripId) {
  const map = readJSON(KEYS.occupied, {});
  return Array.isArray(map[tripId]) ? map[tripId] : [];
}

export function addLocalOccupiedSeats(tripId, seats) {
  const map = readJSON(KEYS.occupied, {});
  map[tripId] = [...new Set([...(map[tripId] || []), ...seats])];
  writeJSON(KEYS.occupied, map);
}

/* ---------------- Tracking simulation state ---------------- */

export function getTrackingState() {
  return readJSON(KEYS.tracking, { from: 'dar', to: 'dod', progress: 0, status: 'idle', speed: 1 });
}

export function saveTrackingState(state) {
  writeJSON(KEYS.tracking, { ...getTrackingState(), ...state });
}

/* ---------------- IndexedDB ticket store ---------------- */

const DB_NAME = 'nenda-offline';
const DB_VERSION = 1;
const STORE = 'tickets';
let dbPromise = null;

function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    if (!('indexedDB' in window)) return resolve(null);
    let request;
    try {
      request = indexedDB.open(DB_NAME, DB_VERSION);
    } catch (e) {
      return resolve(null);
    }
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: 'reference' });
        store.createIndex('createdAt', 'createdAt');
        store.createIndex('status', 'status');
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
    request.onblocked = () => resolve(null);
  });
  return dbPromise;
}

function fallbackTickets() {
  return readJSON(KEYS.ticketsFallback, []);
}

function writeFallbackTickets(list) {
  writeJSON(KEYS.ticketsFallback, list);
}

export async function saveTicket(ticket) {
  const db = await openDB();
  if (!db) {
    const list = fallbackTickets().filter((t) => t.reference !== ticket.reference);
    writeFallbackTickets([ticket, ...list]);
    return ticket;
  }
  await new Promise((resolve) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(ticket);
    tx.oncomplete = resolve;
    tx.onerror = resolve;
    tx.onabort = resolve;
  });
  return ticket;
}

export async function getTickets() {
  const db = await openDB();
  if (!db) return fallbackTickets();
  return new Promise((resolve) => {
    const tx = db.transaction(STORE, 'readonly');
    const request = tx.objectStore(STORE).getAll();
    request.onsuccess = () => resolve((request.result || []).sort((a, b) => b.createdAt - a.createdAt));
    request.onerror = () => resolve(fallbackTickets());
  });
}

export async function getTicket(reference) {
  const db = await openDB();
  if (!db) return fallbackTickets().find((t) => t.reference === reference) || null;
  return new Promise((resolve) => {
    const tx = db.transaction(STORE, 'readonly');
    const request = tx.objectStore(STORE).get(reference);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => resolve(null);
  });
}

export async function updateTicket(ticket) {
  return saveTicket(ticket);
}

export async function deleteTicket(reference) {
  const db = await openDB();
  if (!db) {
    writeFallbackTickets(fallbackTickets().filter((t) => t.reference !== reference));
    return true;
  }
  await new Promise((resolve) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(reference);
    tx.oncomplete = resolve;
    tx.onerror = resolve;
    tx.onabort = resolve;
  });
  return true;
}

export async function clearAllBookings() {
  const tickets = await getTickets();
  await Promise.all(tickets.map((t) => deleteTicket(t.reference)));
  writeJSON(KEYS.occupied, {});
  return tickets.length;
}

export function exportLocalData() {
  return {
    exportedAt: new Date().toISOString(),
    note: 'NENDA local demo data — not a real reservation or payment record.',
    preferences: getPreferences(),
    profile: getProfile(),
    recentSearches: getRecentSearches(20),
    savedDestinations: getSavedDestinations(),
    notifications: getNotifications(),
    checklist: getChecklist(),
    supportMessages: getSupportMessages()
  };
}
