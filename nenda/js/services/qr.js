/**
 * Self-contained QR Code generator (byte mode, ECC level M, versions 1–10).
 * No network request is needed, so tickets remain scannable offline.
 * Based on the ISO/IEC 18004 QR specification.
 */

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
(function initGF() {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) EXP[i] = EXP[i - 255];
})();

function gfMul(a, b) {
  return a && b ? EXP[LOG[a] + LOG[b]] : 0;
}

function generatorPoly(degree) {
  let result = [1];
  for (let i = 0; i < degree; i += 1) {
    const next = new Array(result.length + 1).fill(0);
    for (let j = 0; j < result.length; j += 1) {
      next[j] ^= result[j];
      next[j + 1] ^= gfMul(result[j], EXP[i]);
    }
    result = next;
  }
  return result.slice(1);
}

function eccFor(data, degree, gen) {
  const res = new Uint8Array(degree);
  for (const byte of data) {
    const factor = byte ^ res[0];
    res.copyWithin(0, 1);
    res[degree - 1] = 0;
    for (let i = 0; i < degree; i += 1) res[i] ^= gfMul(gen[i], factor);
  }
  return res;
}

// [count, data codewords per block, ecc codewords per block] for level M
const BLOCKS = {
  1: [[1, 16, 10]], 2: [[1, 28, 16]], 3: [[1, 44, 26]], 4: [[2, 32, 18]],
  5: [[2, 43, 24]], 6: [[4, 27, 16]], 7: [[4, 31, 18]],
  8: [[2, 38, 22], [2, 39, 22]], 9: [[3, 36, 22], [2, 37, 22]],
  10: [[4, 43, 24], [1, 44, 26]]
};

const ALIGN = {
  2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34],
  7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50]
};

function capacityBits(version) {
  return Object.values(BLOCKS[version]).reduce((sum, [count, data]) => sum + count * data, 0) * 8;
}

function bchDigit(data) {
  let digit = 0;
  while (data !== 0) { digit += 1; data >>>= 1; }
  return digit;
}

function bchTypeInfo(data) {
  let d = data << 10;
  while (bchDigit(d) - bchDigit(0x537) >= 0) d ^= 0x537 << (bchDigit(d) - bchDigit(0x537));
  return ((data << 10) | d) ^ 0x5412;
}

function bchTypeNumber(data) {
  let d = data << 12;
  while (bchDigit(d) - bchDigit(0x1f25) >= 0) d ^= 0x1f25 << (bchDigit(d) - bchDigit(0x1f25));
  return (data << 12) | d;
}

function bitAt(value, i) {
  return ((value >>> i) & 1) === 1;
}

function buildCodewords(text, version) {
  const bytes = Array.from(new TextEncoder().encode(text));
  const groups = BLOCKS[version];
  const capacity = Object.values(groups).reduce((sum, [count, data]) => sum + count * data, 0);
  const countBits = version <= 9 ? 8 : 16;
  const bits = [];
  const appendBits = (value, len) => { for (let i = len - 1; i >= 0; i -= 1) bits.push((value >>> i) & 1); };
  appendBits(4, 4);
  appendBits(Math.min(bytes.length, (1 << countBits) - 1), countBits);
  for (const byte of bytes.slice(0, capacity - 2)) appendBits(byte, 8);

  const maxBits = capacity * 8;
  for (let i = 0; i < 4 && bits.length < maxBits; i += 1) bits.push(0);
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j += 1) byte = (byte << 1) | bits[i + j];
    data.push(byte);
  }
  for (let pad = 0xec; data.length < capacity; pad ^= 0xec ^ 0x11) data.push(pad);

  const blocks = [];
  let offset = 0;
  for (const [count, dataLen, eccLen] of groups) {
    const gen = generatorPoly(eccLen);
    for (let i = 0; i < count; i += 1) {
      const chunk = data.slice(offset, offset + dataLen);
      offset += dataLen;
      blocks.push({ data: chunk, ecc: Array.from(eccFor(chunk, eccLen, gen)) });
    }
  }
  const out = [];
  const maxData = Math.max(...blocks.map((b) => b.data.length));
  for (let i = 0; i < maxData; i += 1) for (const b of blocks) if (i < b.data.length) out.push(b.data[i]);
  const maxEcc = Math.max(...blocks.map((b) => b.ecc.length));
  for (let i = 0; i < maxEcc; i += 1) for (const b of blocks) if (i < b.ecc.length) out.push(b.ecc[i]);
  return out;
}

function createMatrix(version, codewords) {
  const size = version * 4 + 17;
  const modules = Array.from({ length: size }, () => new Uint8Array(size));
  const functions = Array.from({ length: size }, () => new Uint8Array(size));
  const set = (row, col, dark) => { modules[row][col] = dark ? 1 : 0; functions[row][col] = 1; };

  // Finder patterns and separators.
  for (const [r, c] of [[0, 0], [0, size - 7], [size - 7, 0]]) {
    for (let dy = -1; dy <= 7; dy += 1) {
      for (let dx = -1; dx <= 7; dx += 1) {
        const row = r + dy; const col = c + dx;
        if (row < 0 || row >= size || col < 0 || col >= size) continue;
        const dist = Math.max(Math.abs(dy - 3), Math.abs(dx - 3));
        set(row, col, dy >= 0 && dy <= 6 && dx >= 0 && dx <= 6 && dist !== 2);
      }
    }
  }

  // Timing patterns.
  for (let i = 8; i < size - 8; i += 1) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }

  // Alignment patterns.
  const centers = ALIGN[version] || [];
  for (const row of centers) {
    for (const col of centers) {
      if ((row <= 8 && col <= 8) || (row <= 8 && col >= size - 9) || (row >= size - 9 && col <= 8)) continue;
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          set(row + dy, col + dx, Math.max(Math.abs(dy), Math.abs(dx)) !== 1);
        }
      }
    }
  }

  // Version information (version 7+).
  if (version >= 7) {
    const bits = bchTypeNumber(version);
    for (let i = 0; i < 18; i += 1) {
      const a = size - 11 + (i % 3); const b = Math.floor(i / 3);
      set(b, a, bitAt(bits, i));
      set(a, b, bitAt(bits, i));
    }
  }

  // Reserve format areas.
  for (let i = 0; i <= 8; i += 1) { set(8, i, false); set(i, 8, false); }
  for (let i = size - 8; i < size; i += 1) { set(8, i, false); set(i, 8, false); }
  set(size - 8, 8, true);

  // Place data bits in zig-zag order.
  let bitIndex = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert += 1) {
      for (let j = 0; j < 2; j += 1) {
        const col = right - j;
        const upward = ((right + 1) & 2) === 0;
        const row = upward ? size - 1 - vert : vert;
        if (!functions[row][col] && bitIndex < codewords.length * 8) {
          modules[row][col] = bitAt(codewords[bitIndex >>> 3], 7 - (bitIndex & 7)) ? 1 : 0;
          bitIndex += 1;
        }
      }
    }
  }

  return { size, modules, functions };
}

function maskApplies(mask, row, col) {
  const x = col; const y = row;
  switch (mask) {
    case 0: return (x + y) % 2 === 0;
    case 1: return y % 2 === 0;
    case 2: return x % 3 === 0;
    case 3: return (x + y) % 3 === 0;
    case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
    case 5: return ((x * y) % 2) + ((x * y) % 3) === 0;
    case 6: return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
    case 7: return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
    default: return false;
  }
}

function applyMask(matrix, mask) {
  for (let row = 0; row < matrix.size; row += 1) {
    for (let col = 0; col < matrix.size; col += 1) {
      if (!matrix.functions[row][col] && maskApplies(mask, row, col)) matrix.modules[row][col] ^= 1;
    }
  }
}

function writeFormat(matrix, mask) {
  const size = matrix.size;
  const bits = bchTypeInfo((0 << 3) | mask); // ECC level M = 00
  const set = (row, col, dark) => { matrix.modules[row][col] = dark ? 1 : 0; };
  for (let i = 0; i <= 5; i += 1) set(i, 8, bitAt(bits, i));
  set(7, 8, bitAt(bits, 6));
  set(8, 8, bitAt(bits, 7));
  set(8, 7, bitAt(bits, 8));
  for (let i = 9; i < 15; i += 1) set(8, 14 - i, bitAt(bits, i));
  for (let i = 0; i < 8; i += 1) set(8, size - 1 - i, bitAt(bits, i));
  for (let i = 8; i < 15; i += 1) set(size - 15 + i, 8, bitAt(bits, i));
  set(size - 8, 8, 1);
}

function penalty(matrix) {
  const { size, modules } = matrix;
  let score = 0;
  for (let i = 0; i < size; i += 1) {
    let rowRun = 1; let colRun = 1;
    for (let j = 1; j < size; j += 1) {
      if (modules[i][j] === modules[i][j - 1]) rowRun += 1;
      else { if (rowRun >= 5) score += 3 + rowRun - 5; rowRun = 1; }
      if (modules[j][i] === modules[j - 1][i]) colRun += 1;
      else { if (colRun >= 5) score += 3 + colRun - 5; colRun = 1; }
    }
    if (rowRun >= 5) score += 3 + rowRun - 5;
    if (colRun >= 5) score += 3 + colRun - 5;
  }
  for (let row = 0; row < size - 1; row += 1) {
    for (let col = 0; col < size - 1; col += 1) {
      const v = modules[row][col];
      if (v === modules[row][col + 1] && v === modules[row + 1][col] && v === modules[row + 1][col + 1]) score += 3;
    }
  }
  const pattern = [1, 0, 1, 1, 1, 0, 1];
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col <= size - 7; col += 1) {
      let match = true;
      for (let i = 0; i < 7; i += 1) if (modules[row][col + i] !== pattern[i]) { match = false; break; }
      if (match) score += 40;
      match = true;
      for (let i = 0; i < 7; i += 1) if (modules[col + i][row] !== pattern[i]) { match = false; break; }
      if (match) score += 40;
    }
  }
  let dark = 0;
  for (let row = 0; row < size; row += 1) for (let col = 0; col < size; col += 1) dark += modules[row][col];
  score += Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
  return score;
}

/** Build a QR matrix for `text`. */
export function generateQR(text) {
  const bytes = new TextEncoder().encode(text).length;
  let version = 1;
  while (version < 10 && bytes > capacityBits(version) / 8 - 4) version += 1;
  const maxBytes = Math.floor(capacityBits(version) / 8) - 4;
  const payload = bytes > maxBytes ? new TextDecoder().decode(new TextEncoder().encode(text).slice(0, maxBytes)) : text;
  const codewords = buildCodewords(payload, version);
  const matrix = createMatrix(version, codewords);
  let bestMask = 0; let bestScore = Infinity;
  for (let mask = 0; mask < 8; mask += 1) {
    applyMask(matrix, mask);
    writeFormat(matrix, mask);
    const score = penalty(matrix);
    if (score < bestScore) { bestScore = score; bestMask = mask; }
    writeFormat(matrix, 0);
    applyMask(matrix, mask);
  }
  applyMask(matrix, bestMask);
  writeFormat(matrix, bestMask);
  return matrix;
}

/** Render a QR SVG string with a quiet zone. */
export function qrSvg(text, options = {}) {
  const matrix = generateQR(text);
  const size = matrix.size;
  const quiet = options.quiet ?? 4;
  const total = size + quiet * 2;
  let path = '';
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (matrix.modules[row][col]) path += `M${col + quiet},${row + quiet}h1v1h-1z`;
    }
  }
  const fg = options.foreground || '#0b1024';
  const bg = options.background || '#ffffff';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges" role="img" aria-label="Ticket QR code"><rect width="${total}" height="${total}" fill="${bg}"/><path d="${path}" fill="${fg}"/></svg>`;
}
