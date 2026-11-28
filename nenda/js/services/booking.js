/** Booking creation and local ticket lifecycle. No real payment is ever processed. */
import { fareBreakdown } from '../data/buses.js';
import { JOURNEY_STAGES } from '../data/content.js';
import { formatTZS } from '../data/operators.js';
import { addLocalOccupiedSeats, getTicket, pushNotification, saveTicket, updateTicket } from './storage.js';

function reference() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  const bytes = new Uint8Array(6);
  if (globalThis.crypto && crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  for (const b of bytes) out += chars[b % chars.length];
  return `NEN-${out}`;
}

export function ticketStages() {
  return JOURNEY_STAGES;
}

export function stageIndex(stageId) {
  const index = JOURNEY_STAGES.findIndex((s) => s.id === stageId);
  return index < 0 ? 0 : index;
}

export function formatMoney(amount) {
  return formatTZS(amount);
}

/**
 * @param {object} data - trip, seats, passengers, terminals, payment method
 * @returns {Promise<object>} saved ticket
 */
export async function createBooking(data) {
  const { trip, seats, passengers, terminalFrom, terminalTo } = data;
  const breakdown = fareBreakdown(trip, seats);
  const ref = reference();
  const ticket = {
    reference: ref,
    createdAt: Date.now(),
    tripId: trip.id,
    from: trip.from,
    to: trip.to,
    date: trip.date,
    depart: trip.depart,
    arrive: trip.arrive,
    duration: trip.duration,
    operatorId: trip.operatorId,
    categoryId: trip.categoryId,
    busNumber: trip.busNumber,
    busTypeId: trip.busTypeId,
    routeKm: trip.routeKm,
    terminalFrom: terminalFrom || '',
    terminalTo: terminalTo || '',
    seats: seats.slice(),
    passengers: passengers.map((p) => ({ ...p })),
    fare: breakdown.fare,
    fee: breakdown.fee,
    total: breakdown.total,
    currency: breakdown.currency,
    paymentMethod: data.paymentMethod || 'mpesa',
    paymentStatus: 'simulated',
    paymentNote: 'Simulation only — no money was transferred.',
    status: 'confirmed',
    stage: 'booked',
    stageUpdatedAt: Date.now(),
    qrPayload: `NENDA|${ref}|${trip.from.toUpperCase()}-${trip.to.toUpperCase()}|${trip.date}|${seats.join(',')}|SIMULATED`,
    localRecord: true
  };
  await saveTicket(ticket);
  addLocalOccupiedSeats(trip.id, seats);
  pushNotification({
    title: 'Booking saved locally', titleSw: 'Uwekaji ulihifadhiwa',
    body: `${ref} · ${trip.from.toUpperCase()} → ${trip.to.toUpperCase()}`,
    icon: 'ticket', type: 'booking', link: `#/ticket?ref=${ref}`
  });
  return ticket;
}

export async function advanceStage(referenceCode) {
  const ticket = await getTicket(referenceCode);
  if (!ticket) return null;
  const index = stageIndex(ticket.stage);
  if (index >= JOURNEY_STAGES.length - 1) return ticket;
  ticket.stage = JOURNEY_STAGES[index + 1].id;
  ticket.stageUpdatedAt = Date.now();
  if (ticket.stage === 'completed') ticket.status = 'completed';
  await updateTicket(ticket);
  return ticket;
}

export async function setStage(referenceCode, stageId) {
  const ticket = await getTicket(referenceCode);
  if (!ticket || !JOURNEY_STAGES.some((s) => s.id === stageId)) return null;
  ticket.stage = stageId;
  ticket.stageUpdatedAt = Date.now();
  ticket.status = stageId === 'completed' ? 'completed' : ticket.status === 'cancelled' ? 'cancelled' : 'confirmed';
  await updateTicket(ticket);
  return ticket;
}

export async function cancelBooking(referenceCode) {
  const ticket = await getTicket(referenceCode);
  if (!ticket) return null;
  ticket.status = 'cancelled';
  ticket.stageUpdatedAt = Date.now();
  await updateTicket(ticket);
  return ticket;
}

export function ticketGroups(tickets) {
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  return {
    all: tickets,
    upcoming: tickets.filter((t) => t.status === 'confirmed' && new Date(`${t.date}T${t.depart}:00`).getTime() > now - dayMs),
    active: tickets.filter((t) => t.status === 'confirmed' && ['boarding', 'departed', 'road', 'near'].includes(t.stage)),
    completed: tickets.filter((t) => t.status === 'completed' || t.stage === 'completed'),
    cancelled: tickets.filter((t) => t.status === 'cancelled')
  };
}
