// The model consumes a continuous footprint, two distance fields, four
// independent noise planes and a pen setting. All tensors use NCHW order.
export const hands = ["textura", "textura-colophon", "broad", "pointed", "fountain"];
export const supplies = ["normal", "flooded", "lean", "dry"];
export const papers = ["writing", "hard", "copy"];

export function settings(hand, ink, paper, pixelSize) {
  const v = new Float32Array(13);
  const pen = hand.startsWith("textura") ? "broad" : hand;
  v[["broad", "pointed", "fountain"].indexOf(pen)] = 1;
  v[3 + supplies.indexOf(ink)] = 1;
  v[7 + papers.indexOf(paper)] = 1;
  // Reference solids fraction 0.08 and drying time 3 seconds are log ratios of 0.
  v[12] = Math.log(pixelSize / 25);
  return v;
}

// The three pooling stages share an eight-pixel grid. Only the central
// rectangle of each prediction is kept. Neighbours supply the context.
export const tileSize = 256;
const context = 96;
const align = n => Math.ceil(n / 8) * 8;

export function* tiles(width, height) {
  for (let y = 0; y < height; y += tileSize) {
    for (let x = 0; x < width; x += tileSize) {
      const x1 = Math.min(x + tileSize, width);
      const y1 = Math.min(y + tileSize, height);
      const left = Math.max(0, x - context);
      const top = Math.max(0, y - context);
      const w = align(Math.min(width, x1 + context) - left);
      const h = align(Math.min(height, y1 + context) - top);
      yield { left, top, w, h, x, y, x1, y1 };
    }
  }
}

export function hash(value) {
  value = Math.imul(value ^ (value >>> 16), 0x7feb352d);
  value = Math.imul(value ^ (value >>> 15), 0x846ca68b);
  return (value ^ (value >>> 16)) >>> 0;
}

export function uniform(n) {
  return ((hash(n) >>> 8) + 0.5) / 16777216;
}

// Absolute coordinates make the same grain land on the same pixel in
// overlapping tiles. Share a grain pattern across the colour separations.
export function noise({ left, top, w, h }, seed) {
  const n = w * h;
  const z = new Float32Array(4 * n);
  for (let y = 0; y < h; y++) {
    const row = hash(top + y) ^ seed;
    for (let x = 0; x < w; x++) {
      const key = hash((left + x) ^ row);
      for (let pair = 0; pair < 2; pair++) {
        const r = Math.sqrt(-2 * Math.log(uniform(key + 2 * pair)));
        const a = 2 * Math.PI * uniform(key + 2 * pair + 1);
        const offset = (pair * 2 * n) + y * w + x;
        z[offset] = r * Math.cos(a);
        z[offset + n] = r * Math.sin(a);
      }
    }
  }
  return z;
}

// Find the nearest target in each row. In a column, a candidate at row q
// costs (y - q)^2 + horizontalDistanceSquared[q]. Keep only candidates that
// are closest somewhere, in increasing order of their first winning y.
function distance(coverage, out, w, h, toInk, pixelSize) {
  for (let base = 0; base < w * h; base += w) {
    let nearest = -Infinity;
    for (let x = 0; x < w; x++) {
      if ((coverage[base + x] > 0.5) === toInk) nearest = x;
      out[base + x] = (x - nearest) ** 2;
    }
    nearest = Infinity;
    for (let x = w - 1; x >= 0; x--) {
      if (out[base + x] === 0) nearest = x;
      else out[base + x] = Math.min(out[base + x], (nearest - x) ** 2);
    }
  }

  const rows = new Int32Array(h);
  const costs = new Float64Array(h);
  const starts = new Float64Array(h);
  for (let x = 0; x < w; x++) {
    let count = 0;
    for (let q = 0; q < h; q++) {
      const d = out[q * w + x];
      if (!Number.isFinite(d)) continue;
      let start = -Infinity;
      while (count) {
        const p = rows[count - 1];
        start = (q + p) * 0.5 + (d - costs[count - 1]) / (2 * (q - p));
        if (start > starts[count - 1]) break;
        count--;
      }
      starts[count] = count ? start : -Infinity;
      rows[count] = q;
      costs[count++] = d;
    }
    let best = 0;
    for (let y = 0; y < h; y++) {
      while (best + 1 < count && starts[best + 1] <= y) best++;
      const squared = count ? costs[best] + (y - rows[best]) ** 2 : Infinity;
      const d = Math.sqrt(squared) * pixelSize / 100;
      out[y * w + x] = toInk ? Math.exp(-d) : Math.min(d, 4);
    }
  }
}

export function fields(coverage, w, h, pixelSize) {
  const n = w * h;
  const input = new Float32Array(3 * n);
  input.set(coverage);
  distance(coverage, input.subarray(n, 2 * n), w, h, false, pixelSize);
  distance(coverage, input.subarray(2 * n), w, h, true, pixelSize);
  return input;
}
