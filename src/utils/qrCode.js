/**
 * Lightweight pure-JS standard QR Code matrix generator (Versions 1-10, Byte mode, EC Level M).
 * Generates an SVG data-URI or boolean matrix with zero external dependencies.
 */

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return EXP[LOG[a] + LOG[b]];
}

function rsGeneratorPoly(ecLen) {
  let poly = [1];
  for (let i = 0; i < ecLen; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsEncode(data, ecLen) {
  const gen = rsGeneratorPoly(ecLen);
  const res = new Uint8Array(data.length + ecLen);
  res.set(data);
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

// Version specs for EC Level M: [totalCodewords, ecPerBlock, blocksG1, dataG1, blocksG2, dataG2]
const VERSION_M = {
  1: [26, 10, 1, 16, 0, 0],
  2: [44, 16, 1, 28, 0, 0],
  3: [70, 26, 1, 44, 0, 0],
  4: [100, 18, 2, 32, 0, 0],
  5: [134, 24, 2, 43, 0, 0],
  6: [172, 16, 4, 27, 0, 0],
  7: [196, 18, 4, 31, 0, 0],
  8: [242, 22, 2, 38, 2, 39],
  9: [292, 22, 3, 36, 2, 37],
  10: [346, 26, 4, 43, 1, 44],
};

const ALIGNMENT_POS = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
  8: [6, 24, 42],
  9: [6, 26, 46],
  10: [6, 28, 50],
};

function encodeData(bytes) {
  let version = 1;
  while (version <= 10) {
    const [, , b1, d1, b2, d2] = VERSION_M[version];
    const capBits = (b1 * d1 + b2 * d2) * 8;
    const countBits = version < 10 ? 8 : 16;
    const neededBits = 4 + countBits + bytes.length * 8;
    if (neededBits <= capBits) break;
    version++;
  }
  if (version > 10) {
    version = 10;
    bytes = bytes.slice(0, 210);
  }

  const [, ecPerBlock, b1, d1, b2, d2] = VERSION_M[version];
  const totalDataBytes = b1 * d1 + b2 * d2;
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };

  pushBits(0b0100, 4); // Byte mode
  pushBits(bytes.length, version < 10 ? 8 : 16);
  for (const b of bytes) pushBits(b, 8);

  const maxBits = totalDataBytes * 8;
  for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);
  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (bits.length < maxBits) {
    pushBits(padBytes[padIdx % 2], 8);
    padIdx++;
  }

  const dataBytes = new Uint8Array(totalDataBytes);
  for (let i = 0; i < totalDataBytes; i++) {
    let val = 0;
    for (let b = 0; b < 8; b++) val = (val << 1) | bits[i * 8 + b];
    dataBytes[i] = val;
  }

  // Split into blocks and generate EC
  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;
  for (let i = 0; i < b1; i++) {
    const blk = dataBytes.slice(offset, offset + d1);
    dataBlocks.push(blk);
    ecBlocks.push(rsEncode(blk, ecPerBlock));
    offset += d1;
  }
  for (let i = 0; i < b2; i++) {
    const blk = dataBytes.slice(offset, offset + d2);
    dataBlocks.push(blk);
    ecBlocks.push(rsEncode(blk, ecPerBlock));
    offset += d2;
  }

  // Interleave
  const finalBytes = [];
  const maxDataLen = Math.max(d1, d2);
  for (let i = 0; i < maxDataLen; i++) {
    for (const blk of dataBlocks) {
      if (i < blk.length) finalBytes.push(blk[i]);
    }
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (const blk of ecBlocks) {
      if (i < blk.length) finalBytes.push(blk[i]);
    }
  }

  const finalBits = [];
  for (const byte of finalBytes) {
    for (let b = 7; b >= 0; b--) finalBits.push((byte >> b) & 1);
  }
  // Remainder bits
  while (finalBits.length < finalBytes.length * 8 + 7) finalBits.push(0);

  return { version, bits: finalBits };
}

function buildMatrix(version, bits) {
  const size = version * 4 + 17;
  const mat = Array.from({ length: size }, () => Array(size).fill(null));
  const reserved = Array.from({ length: size }, () => Array(size).fill(false));

  const setModule = (r, c, val, lock = true) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      mat[r][c] = val;
      if (lock) reserved[r][c] = true;
    }
  };

  const drawFinder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr;
        const c = c0 + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const isBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const isCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setModule(r, c, inOuter && (isBorder || isCore) ? 1 : 0, true);
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Alignment patterns
  const alignCoords = ALIGNMENT_POS[version] || [];
  for (const r of alignCoords) {
    for (const c of alignCoords) {
      if (reserved[r][c]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const isDark = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
          setModule(r + dr, c + dc, isDark ? 1 : 0, true);
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    if (!reserved[6][i]) setModule(6, i, i % 2 === 0 ? 1 : 0, true);
    if (!reserved[i][6]) setModule(i, 6, i % 2 === 0 ? 1 : 0, true);
  }

  // Dark module & reserve format info areas
  setModule(size - 8, 8, 1, true);
  for (let i = 0; i < 9; i++) {
    if (!reserved[8][i]) reserved[8][i] = true;
    if (!reserved[i][8]) reserved[i][8] = true;
  }
  for (let i = size - 8; i < size; i++) {
    reserved[8][i] = true;
    reserved[i][8] = true;
  }

  // Version info for version >= 7
  if (version >= 7) {
    let rem = version << 12;
    for (let i = 17; i >= 12; i--) {
      if ((rem >> i) & 1) rem ^= 0x1f25 << (i - 12);
    }
    const verBits = (version << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const bit = (verBits >> i) & 1;
      const a = Math.floor(i / 3);
      const b = size - 11 + (i % 3);
      setModule(a, b, bit, true);
      setModule(b, a, bit, true);
    }
  }

  // Place data bits (zigzag)
  let bitIdx = 0;
  let up = true;
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < size; step++) {
      const r = up ? size - 1 - step : step;
      for (const c of [col, col - 1]) {
        if (!reserved[r][c]) {
          mat[r][c] = bitIdx < bits.length ? bits[bitIdx++] : 0;
        }
      }
    }
    up = !up;
  }

  // Evaluate mask 0..7 and pick lowest penalty
  const maskFns = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (_, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
  ];

  const writeFormat = (grid, maskId) => {
    const data5 = (0b00 << 3) | maskId; // EC Level M = 00
    let rem = data5 << 10;
    for (let i = 14; i >= 10; i--) {
      if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
    }
    const fmt = ((data5 << 10) | rem) ^ 0x5412;
    const coords1 = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
    ];
    for (let i = 0; i < 15; i++) {
      const bit = (fmt >> (14 - i)) & 1;
      const [r1, c1] = coords1[i];
      grid[r1][c1] = bit;
      if (i < 8) grid[size - 1 - i][8] = bit;
      else grid[8][size - 15 + i] = bit;
    }
  };

  let bestMask = 0;
  let bestScore = Infinity;
  let bestGrid = mat;

  for (let m = 0; m < 8; m++) {
    const fn = maskFns[m];
    const grid = mat.map((row, r) =>
      row.map((val, c) => (reserved[r][c] ? val : val ^ (fn(r, c) ? 1 : 0)))
    );
    writeFormat(grid, m);

    let score = 0;
    for (let r = 0; r < size; r++) {
      let run = 1;
      for (let c = 1; c < size; c++) {
        if (grid[r][c] === grid[r][c - 1]) run++;
        else {
          if (run >= 5) score += run - 2;
          run = 1;
        }
      }
      if (run >= 5) score += run - 2;
    }
    for (let c = 0; c < size; c++) {
      let run = 1;
      for (let r = 1; r < size; r++) {
        if (grid[r][c] === grid[r - 1][c]) run++;
        else {
          if (run >= 5) score += run - 2;
          run = 1;
        }
      }
      if (run >= 5) score += run - 2;
    }
    if (score < bestScore) {
      bestScore = score;
      bestMask = m;
      bestGrid = grid;
    }
  }

  void bestMask;
  return bestGrid;
}

export function generateQrMatrix(text) {
  const bytes = new TextEncoder().encode(String(text));
  const { version, bits } = encodeData(bytes);
  return buildMatrix(version, bits);
}

export function buildUpiPayload({ upiId, storeName, amount, orderId }) {
  const pa = encodeURIComponent((upiId || 'healthbuddy@upi').trim());
  const pn = encodeURIComponent((storeName || 'HealthBuddy Ayushman Medicals').trim());
  const am = Number(amount) > 0 ? Number(amount).toFixed(2) : '';
  const tn = encodeURIComponent(`Medicine Order ${orderId || ''}`.trim());
  return `upi://pay?pa=${pa}&pn=${pn}${am ? `&am=${am}` : ''}&cu=INR&tn=${tn}`;
}
