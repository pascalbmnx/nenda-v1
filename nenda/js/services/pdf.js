/**
 * Tiny dependency-free PDF writer for ticket downloads.
 * Produces a valid single-page PDF with selectable text and simple shapes.
 * Works offline because nothing is fetched from the network.
 */

function ascii(text) {
  return String(text ?? '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[^\x20-\x7E]/g, '?');
}

function esc(text) {
  return ascii(text).replace(/([\\()])/g, '\\$1');
}

function text(x, y, value, size = 11, bold = false, color = '0.07 0.10 0.20') {
  return `BT ${color} rg /${bold ? 'F2' : 'F1'} ${size} Tf ${x} ${y} Td (${esc(value)}) Tj ET\n`;
}

function line(x1, y1, x2, y2, color = '0.86 0.88 0.93') {
  return `${color} RG 0.8 w ${x1} ${y1} m ${x2} ${y2} l S\n`;
}

export function buildTicketPdf(ticket, labels = {}) {
  const content = [];
  const W = 595; const H = 842;
  // Header band
  content.push('0.12 0.16 0.36 rg 0 712 595 130 re f\n');
  content.push('0.30 0.27 0.85 rg 0 707 595 5 re f\n');
  content.push(text(48, 790, 'NENDA', 26, true, '1 1 1'));
  content.push(text(48, 766, labels.subtitle || 'TANZANIA BUS JOURNEY — LOCAL SIMULATION', 9, false, '0.80 0.84 0.98'));
  content.push(text(48, 729, `${labels.route || ''}`, 20, true, '1 1 1'));
  content.push(text(48, 710, `${ticket.date}  •  ${ticket.depart} – ${ticket.arrive}`, 10, false, '0.83 0.87 1'));

  // Ticket reference box
  content.push('0.95 0.95 0.99 rg 48 640 499 48 re f\n');
  content.push(text(62, 669, labels.reference || 'BOOKING REFERENCE', 8, true, '0.35 0.40 0.55'));
  content.push(text(62, 650, ticket.reference, 16, true));
  content.push(text(400, 650, `${ticket.status || 'confirmed'} / ${ticket.paymentStatus || 'simulated'}`, 9, false, '0.35 0.40 0.55'));

  const rows = [
    [labels.passenger || 'Passenger', (ticket.passengers || []).map((p) => p.name).join(', ')],
    [labels.operator || 'Operator', labels.operatorName || ticket.operatorId],
    [labels.bus || 'Bus', ticket.busNumber || '—'],
    [labels.category || 'Category', labels.categoryName || ticket.categoryId],
    [labels.seats || 'Seats', (ticket.seats || []).join(', ')],
    [labels.departureTerminal || 'Departure terminal', labels.terminalFrom || ticket.terminalFrom || '—'],
    [labels.destinationTerminal || 'Destination terminal', labels.terminalTo || ticket.terminalTo || '—'],
    [labels.duration || 'Duration', labels.durationValue || '—'],
    [labels.fare || 'Fare', `${Math.round(ticket.fare).toLocaleString('en-TZ')} TZS`],
    [labels.fee || 'Service fee', `${Math.round(ticket.fee).toLocaleString('en-TZ')} TZS`]
  ];
  let y = 608;
  for (const [key, value] of rows) {
    content.push(text(48, y, key, 9, false, '0.42 0.47 0.60'));
    content.push(text(230, y, value, 10, true));
    content.push(line(48, y - 9, 547, y - 9));
    y -= 34;
  }

  content.push('0.30 0.27 0.85 rg 48 214 499 1 re f\n');
  content.push(text(48, 190, labels.total || 'TOTAL (LOCAL SIMULATION)', 10, true, '0.30 0.27 0.85'));
  content.push(text(410, 186, `${Math.round(ticket.total).toLocaleString('en-TZ')} TZS`, 18, true));
  content.push(text(48, 145, labels.notice || 'Simulation only — no money was transferred and no operator was notified.', 9, false, '0.55 0.30 0.10'));
  content.push(text(48, 126, labels.notice2 || 'This document is a locally stored demo record, not a real travel ticket.', 9, false, '0.55 0.30 0.10'));
  content.push(text(48, 95, `Created: ${new Date(ticket.createdAt).toLocaleString('en-TZ')}`, 8, false, '0.45 0.49 0.58'));
  content.push(text(48, 80, `QR payload: ${ticket.qrPayload}`, 7, false, '0.45 0.49 0.58'));
  content.push(line(48, 60, 547, 60));
  content.push(text(48, 44, 'NENDA • frontend-only demo • data stored on this device', 8, false, '0.45 0.49 0.58'));

  const stream = content.join('');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>`,
    `<< /Length ${stream.length} >>\nstream\n${stream}endstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((obj, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${obj}\nendobj\n`;
  });
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
  return pdf;
}

export function downloadTicketPdf(ticket, labels, filename) {
  const pdf = buildTicketPdf(ticket, labels);
  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || `NENDA-${ticket.reference}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
