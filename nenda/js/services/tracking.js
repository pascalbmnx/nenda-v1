/**
 * Local tracking simulation. Uses configurable route coordinates and a
 * user-controlled play/pause/reset controller. This is NOT real GPS tracking.
 */
import { getDestination } from '../data/destinations.js';
import { getRoute } from '../data/routes.js';
import { getTrackingState, saveTrackingState } from './storage.js';

const FULL_ROUTE_MS = 60000;

export function createTrackingController(options = {}) {
  const saved = getTrackingState();
  let state = {
    from: options.from || saved.from || 'dar',
    to: options.to || saved.to || 'dod',
    progress: options.progress ?? saved.progress ?? 0,
    status: options.status || 'idle',
    speed: options.speed || saved.speed || 1,
    lastTs: 0
  };
  let raf = 0;
  let lastPersist = 0;
  const onUpdate = options.onUpdate || (() => {});
  const onComplete = options.onComplete || (() => {});

  function snapshot() {
    const from = getDestination(state.from);
    const to = getDestination(state.to);
    const route = getRoute(state.from, state.to);
    const p = Math.max(0, Math.min(1, state.progress));
    const lat = from && to ? from.lat + (to.lat - from.lat) * p : 0;
    const lng = from && to ? from.lng + (to.lng - from.lng) * p : 0;
    const minutesLeft = route ? Math.round(route.minutes * (1 - p)) : 0;
    return {
      ...state,
      progress: p,
      percent: Math.round(p * 100),
      lat, lng,
      minutesLeft,
      statusLabel: state.status
    };
  }

  function emit(persist = false) {
    const snap = snapshot();
    onUpdate(snap);
    if (persist || Date.now() - lastPersist > 1500) {
      saveTrackingState({ from: state.from, to: state.to, progress: state.progress, status: state.status, speed: state.speed });
      lastPersist = Date.now();
    }
  }

  function tick(ts) {
    if (state.status !== 'running') return;
    if (!state.lastTs) state.lastTs = ts;
    const delta = ts - state.lastTs;
    state.lastTs = ts;
    state.progress = Math.min(1, state.progress + (delta * state.speed) / FULL_ROUTE_MS);
    if (state.progress >= 1) {
      state.status = 'completed';
      emit(true);
      onComplete(snapshot());
      return;
    }
    emit();
    raf = requestAnimationFrame(tick);
  }

  return {
    start() {
      if (state.status === 'running') return;
      if (state.progress >= 1) state.progress = 0;
      state.status = 'running';
      state.lastTs = 0;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
      emit(true);
    },
    pause() {
      if (state.status !== 'running') return;
      state.status = 'paused';
      cancelAnimationFrame(raf);
      emit(true);
    },
    reset() {
      cancelAnimationFrame(raf);
      state.progress = 0;
      state.status = 'idle';
      state.lastTs = 0;
      emit(true);
    },
    setProgress(value) {
      state.progress = Math.max(0, Math.min(1, Number(value) || 0));
      if (state.status === 'completed' && state.progress < 1) state.status = 'paused';
      emit(true);
    },
    setSpeed(value) {
      state.speed = Math.max(0.25, Math.min(4, Number(value) || 1));
      emit(true);
    },
    setRoute(from, to) {
      if (!from || !to || from === to) return;
      state.from = from;
      state.to = to;
      state.progress = 0;
      state.status = 'idle';
      emit(true);
    },
    getState: snapshot,
    destroy() {
      cancelAnimationFrame(raf);
      if (state.status === 'running') {
        state.status = 'paused';
        saveTrackingState({ from: state.from, to: state.to, progress: state.progress, status: 'paused', speed: state.speed });
      }
    }
  };
}

export function simulateEta(progress, route) {
  if (!route) return '—';
  const left = Math.max(0, Math.round(route.minutes * (1 - progress)));
  const arrival = new Date(Date.now() + left * 60000);
  return arrival.toLocaleTimeString('en-TZ', { hour: '2-digit', minute: '2-digit', hour12: false });
}
