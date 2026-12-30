// An optional second pass. Draw individual curved marks on top of the
// neural impression, using the original footprint to steer the nib.
import { hash, uniform } from "./fields.js";

const dye = [0.063, 0.052, 0.073];
const unit = value => Math.max(0, Math.min(1, value));
const encode = value => Math.floor(unit(value) * 255 + 0.5);

function smooth(low, high, x) {
  const u = unit((x - low) / (high - low));
  return u * u * (3 - 2 * u);
}

function deposit(data, index, ink) {
  const remain = (data[index + 3] / 255) * (1 - ink);
  const alpha = ink + remain;
  data[index + 3] = encode(alpha);
  for (let c = 0; c < 3; c++) {
    const tone = (data[index + c] / 255) * remain + dye[c] * ink;
    data[index + c] = data[index + 3] ? encode(tone / alpha) : 0;
  }
}

export function hatch({ data, width, height }, coverage, hand, { pixelSize, seed, strokeOpacity }) {
  const pitch = Math.round(275 / pixelSize);
  const step = 70 / pixelSize;
  const pressure = hand === "pointed" ? 0.56 : 0.20;
  function tone(x, y) {
    const col = Math.max(0, Math.min(width - 1, Math.floor(x)));
    const row = Math.max(0, Math.min(height - 1, Math.floor(y)));
    return coverage[row * width + col];
  }

  function mark(col, row) {
    const id = hash(col ^ hash(row) ^ seed);
    const cx = pitch * (col + 0.5 + 0.62 * (uniform(id) - 0.5) + (row & 1 ? 0.21 : -0.21));
    const cy = pitch * (row + 0.5 + 0.62 * (uniform(id + 1) - 0.5));
    const d = pitch * 0.65;
    const east = tone(cx + d, cy), west = tone(cx - d, cy);
    const north = tone(cx, cy - d), south = tone(cx, cy + d);
    const load = 0.5 * tone(cx, cy) + 0.125 * (east + west + south + north);
    if (uniform(id + 8) >= smooth(0.025, 0.66, load)) return;

    // Bend towards the nearest edge without flipping the pen's direction.
    const angle = -0.64 + 0.17 * Math.sin(cx / (pitch * 11) + cy / (pitch * 7))
      + 0.19 * (uniform(id + 2) - 0.5);
    const gx = east - west, gy = south - north;
    const gradient = Math.hypot(gx, gy);
    let vx = Math.cos(angle), vy = Math.sin(angle);
    const turn = smooth(0.035, 0.47, gradient) * 0.88;
    const sign = -gy * vx + gx * vy < 0 ? -1 : 1;
    const tangent = sign * turn / Math.max(gradient, 0.001);
    vx = (1 - turn) * vx - gy * tangent;
    vy = (1 - turn) * vy + gx * tangent;
    const length = Math.hypot(vx, vy);
    vx /= length;
    vy /= length;

    const half = pitch * (0.57 + 0.64 * uniform(id + 3) + 0.32 * load);
    const bend = pitch * (0.025 + 0.11 * uniform(id + 4)) * (uniform(id + 5) > 0.5 ? 1 : -1);
    const broad = 0.073 + 0.095 * Math.abs(0.7071 * (vx + vy));
    const gauge = hand === "pointed" ? 0.080 : hand === "fountain" ? 0.102 : broad;
    const radius = pitch * gauge * (0.68 + 0.48 * uniform(id + 6)) * (0.70 + 0.45 * load);
    const opacity = (0.68 + 0.30 * uniform(id + 7)) * strokeOpacity;
    const bound = Math.abs(bend) + radius + 1;
    const dx = half * Math.abs(vx) + bound * Math.abs(vy);
    const dy = half * Math.abs(vy) + bound * Math.abs(vx);
    const endX = Math.min(width, Math.ceil(cx + dx));
    const endY = Math.min(height, Math.ceil(cy + dy));
    for (let y = Math.max(0, Math.floor(cy - dy)); y < endY; y++) {
      for (let x = Math.max(0, Math.floor(cx - dx)); x < endX; x++) {
        const px = x + 0.5, py = y + 0.5;
        const u = ((px - cx) * vx + (py - cy) * vy) / half;
        const across = (py - cy) * vx - (px - cx) * vy;
        if (Math.abs(u) >= 1 || Math.abs(across) > bound) continue;
        const arch = 1 - u * u;
        const lift = smooth(0, 0.23 + 0.29 * (0.5 + 0.5 * u), 1 - Math.abs(u));
        const edge = unit(radius * lift * (1 + pressure * u) + 0.5 - Math.abs(across - bend * arch)) * lift;
        if (!edge) continue;
        const avg = 0.25 * (tone(px + step, py) + tone(px - step, py) +
          tone(px, py + step) + tone(px, py - step));
        const grain = (0.83 + 0.17 * uniform(x ^ hash(y) ^ seed)) * (0.72 + 0.28 * arch);
        const ink = edge * opacity * grain * smooth(0.025, 0.48, tone(px, py)) * smooth(0.08, 0.86, avg);
        if (ink > 0) deposit(data, 4 * (y * width + x), ink);
      }
    }
  }

  for (let row = -2; row <= Math.ceil(height / pitch) + 2; row++) {
    for (let col = -2; col <= Math.ceil(width / pitch) + 2; col++) mark(col, row);
  }
}
