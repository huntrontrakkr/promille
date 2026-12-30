"""Optional short, tapered pen strokes following the local edge of a single-ink mask."""

import math

import numpy as np

from ._model import _hash32, _uniform

_DYE = np.array([0.063, 0.052, 0.073])


def _ease(lo, hi, v):
    q = np.clip((v - lo) / (hi - lo), 0, 1)
    return q * q * (3 - 2 * q)


def _blend(pixels, index, a):
    # Process overlapping marks in their original order. Draw disjoint pixels together.
    while index.size:
        ids, first = np.unique(index, return_index=True)
        color = pixels[ids].astype(np.float64) / 255
        opacity = a[first]
        rest = color[:, 3] * (1 - opacity)
        alpha = rest + opacity
        rgb = (rest[:, None] * color[:, :3] + _DYE * opacity[:, None]) / alpha[:, None]
        color[:, :3], color[:, 3] = rgb, alpha
        quantized = np.floor(np.clip(color, 0, 1) * 255 + 0.5).astype(np.uint8)
        quantized[quantized[:, 3] == 0] = 0
        pixels[ids] = quantized
        if ids.size == index.size:
            break
        left = np.ones(index.size, dtype=bool)
        left[first] = False
        index, a = index[left], a[left]


def hatch(image, coverage, hand, pixel_size, seed, opacity):
    """Accumulate a staggered grid of curved strokes over a straight-RGBA image."""
    h, w = coverage.shape
    pitch = math.floor(275 / pixel_size + 0.5)
    cols = math.ceil(w / pitch) + 5
    count = cols * (math.ceil(h / pitch) + 5)
    pixels = image.reshape(-1, 4)

    def sample(x, y):
        ix = np.clip(np.floor(x).astype(np.int64), 0, w - 1)
        iy = np.clip(np.floor(y).astype(np.int64), 0, h - 1)
        return coverage[iy, ix].astype(np.float64)

    # Process small runs of cells. Stroke geometry is measured in image pixels,
    # independent of the tile grid used for neural inference.
    reach = math.ceil(1.65 * pitch)
    gy, gx = np.mgrid[-reach:reach + 1, -reach:reach + 1].reshape(2, -1)
    for offset in range(0, count, 128):
        cells = np.arange(offset, min(count, offset + 128))
        col, row = cells % cols - 2, cells // cols - 2
        key = _hash32(col.astype(np.uint32) ^ _hash32(row.astype(np.uint32)) ^ np.uint32(seed))
        cx = (col + 0.5 + 0.62 * (_uniform(key) - 0.5) + np.where(row & 1, 0.21, -0.21)) * pitch
        cy = (row + 0.5 + 0.62 * (_uniform(key + 1) - 0.5)) * pitch
        d = 0.65 * pitch
        r, l = sample(cx + d, cy), sample(cx - d, cy)
        b, t = sample(cx, cy + d), sample(cx, cy - d)
        tone = 0.5 * sample(cx, cy) + 0.125 * (r + l + b + t)
        put = _uniform(key + 8) < _ease(0.025, 0.66, tone)
        if not put.any():
            continue

        # Steer each stroke toward the tangent of the closest edge.
        dx, dy = r - l, b - t
        gradient = np.hypot(dx, dy)
        angle = (-0.64 + 0.17 * np.sin(cx / (11 * pitch) + cy / (7 * pitch))
                 + 0.19 * (_uniform(key + 2) - 0.5))
        u, v = np.cos(angle), np.sin(angle)
        side = np.where(dx * v - dy * u < 0, -1, 1) / np.maximum(0.001, gradient)
        strength = 0.88 * _ease(0.035, 0.47, gradient)
        u, v = u * (1 - strength) - dy * side * strength, v * (1 - strength) + dx * side * strength
        norm = np.hypot(u, v)
        u, v = u / norm, v / norm
        half = pitch * (0.57 + 0.64 * _uniform(key + 3) + 0.32 * tone)
        bend = pitch * (0.025 + 0.11 * _uniform(key + 4)) * np.where(_uniform(key + 5) > 0.5, 1, -1)
        gauge = {"pointed": 0.080, "fountain": 0.102}.get(hand, 0.073 + 0.095 * np.abs(0.7071 * (u + v)))
        radius = pitch * gauge * (0.68 + 0.48 * _uniform(key + 6)) * (0.70 + 0.45 * tone)
        load = (0.68 + 0.30 * _uniform(key + 7)) * opacity
        pressure = 0.56 if hand == "pointed" else 0.20

        # Map pixel centers into each stroke's moving frame.
        active = np.flatnonzero(put)
        x = np.floor(cx[active, None]).astype(np.int64) + gx
        y = np.floor(cy[active, None]).astype(np.int64) + gy
        px, py = x + 0.5 - cx[active, None], y + 0.5 - cy[active, None]
        along = (px * u[active, None] + py * v[active, None]) / half[active, None]
        across = -px * v[active, None] + py * u[active, None]
        width = np.abs(bend) + radius + 1
        keep = ((x >= 0) & (y >= 0) & (x < w) & (y < h)
                & (np.abs(along) < 1) & (np.abs(across) <= width[active, None]))
        j = active[np.nonzero(keep)[0]]
        if not j.size:
            continue
        x, y, along, across = x[keep], y[keep], along[keep], across[keep]
        arch = 1 - along ** 2
        lift = _ease(0, 0.23 + 0.29 * (0.5 + 0.5 * along), 1 - np.abs(along))
        width = radius[j] * lift * (1 + pressure * along)
        edge = np.clip(width + 0.5 - np.abs(across - bend[j] * arch), 0, 1) * lift
        step = 70 / pixel_size
        px, py = x + 0.5, y + 0.5
        avg = 0.25 * (sample(px + step, py) + sample(px - step, py)
                      + sample(px, py + step) + sample(px, py - step))
        grain = _uniform(x.astype(np.uint32) ^ _hash32(y.astype(np.uint32)) ^ np.uint32(seed))
        deposit = (0.83 + 0.17 * grain) * (0.72 + 0.28 * arch)
        alpha = edge * load[j] * deposit * _ease(0.025, 0.48, sample(px, py)) * _ease(0.08, 0.86, avg)
        hit = alpha > 0
        _blend(pixels, (y * w + x)[hit], alpha[hit])
