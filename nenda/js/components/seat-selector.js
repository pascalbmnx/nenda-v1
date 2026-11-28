/** Interactive top-view bus seat map with local occupancy and multi-seat selection. */
import { SEAT_ROWS, SEAT_COLUMNS, isPremiumSeat, seatPrice } from '../data/buses.js';
import { formatTZS } from '../data/operators.js';
import { t } from '../i18n.js';
import { esc, icon, toast, announce } from './ui.js';

export function createSeatSelector({ container, trip, occupiedSeats = [], maxSeats = 1, onChange = () => {} } = {}) {
  if (!container || !trip) return null;
  const occupied = new Set(occupiedSeats);
  let selected = [];

  function seatMarkup(row, col) {
    const id = `${row}${col}`;
    const isOccupied = occupied.has(id);
    const premium = isPremiumSeat(id);
    const classes = ['seat', isOccupied ? 'occupied' : '', premium ? 'premium' : ''].filter(Boolean).join(' ');
    const label = `${t('checkout.seat')} ${id}, ${formatTZS(seatPrice(trip, id))}${isOccupied ? `, ${t('seats.occupied')}` : ''}`;
    return `<button type="button" class="${classes}" data-seat="${id}" aria-pressed="false" aria-label="${esc(label)}" ${isOccupied ? `disabled aria-disabled="true"` : ''} title="${esc(`${id} · ${formatTZS(seatPrice(trip, id))}`)}">${id}</button>`;
  }

  function render() {
    const seats = [];
    for (let row = 1; row <= SEAT_ROWS; row += 1) {
      seats.push(seatMarkup(row, 'A'));
      seats.push(seatMarkup(row, 'B'));
      seats.push(`<div class="aisle" aria-hidden="true">${row % 2 ? t('seats.aisle') : ''}</div>`);
      seats.push(seatMarkup(row, 'C'));
      seats.push(seatMarkup(row, 'D'));
    }
    container.innerHTML = `<div class="bus-shell">
      <div class="driver-zone">
        <span class="driver-seat"><span class="driver-wheel" aria-hidden="true"></span>${esc(t('seats.driver'))}</span>
        <span class="door-label">${esc(t('seats.entrance'))}</span>
      </div>
      <div class="seat-grid" role="group" aria-label="${esc(t('seats.title'))}">${seats.join('')}</div>
    </div>
    <div class="seat-legend">
      <span class="legend-item"><span class="legend-dot"></span>${esc(t('seats.available'))}</span>
      <span class="legend-item"><span class="legend-dot selected"></span>${esc(t('seats.selected'))}</span>
      <span class="legend-item"><span class="legend-dot occupied"></span>${esc(t('seats.occupied'))}</span>
      <span class="legend-item"><span class="legend-dot premium"></span>${esc(t('seats.premium'))}</span>
    </div>`;
    container.querySelectorAll('[data-seat]').forEach((btn) => btn.addEventListener('click', () => toggle(btn.dataset.seat)));
    sync();
  }

  function sync() {
    container.querySelectorAll('[data-seat]').forEach((btn) => {
      const isSelected = selected.includes(btn.dataset.seat);
      btn.classList.toggle('selected', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });
  }

  function toggle(seatId) {
    if (occupied.has(seatId)) return;
    if (selected.includes(seatId)) {
      selected = selected.filter((id) => id !== seatId);
    } else if (selected.length < maxSeats) {
      selected = [...selected, seatId].sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
    } else {
      toast(t('seats.max'), 'warning');
      announce(t('seats.limit', { n: maxSeats }));
      return;
    }
    sync();
    onChange(getSelected());
  }

  function getSelected() { return selected.slice(); }

  function setSelected(ids) {
    selected = (ids || []).filter((id) => !occupied.has(id)).slice(0, maxSeats);
    sync();
    onChange(getSelected());
  }

  function markOccupied(ids) {
    (ids || []).forEach((id) => occupied.add(id));
    selected = selected.filter((id) => !occupied.has(id));
    render();
    onChange(getSelected());
  }

  render();
  return { getSelected, setSelected, markOccupied, render, element: container };
}
