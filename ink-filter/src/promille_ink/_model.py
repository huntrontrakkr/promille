"""Read packaged INT8 graphs and prepare the three neural inputs."""

from __future__ import annotations

from hashlib import sha256
from importlib.resources import files
import json
from numbers import Integral, Real
from pathlib import Path

import numpy as np
import onnxruntime as ort
from scipy.ndimage import distance_transform_edt

HANDS = ("textura", "textura-colophon", "broad", "pointed", "fountain")
INKS = ("normal", "flooded", "lean", "dry")
PAPERS = ("writing", "hard", "copy")
PIXEL_SIZES = (20, 25, 30, 40)


def choice(name, value, allowed):
    if value not in allowed:
        raise ValueError(f"{name} must be one of {', '.join(map(str, allowed))}")


def integer(name, value, lo, hi):
    if isinstance(value, bool) or not isinstance(value, Integral) or not lo <= value <= hi:
        raise ValueError(f"{name} must be an integer from {lo} to {hi}")
    return int(value)


def fraction(name, value):
    if isinstance(value, bool) or not isinstance(value, Real) or not 0 <= value <= 1:
        raise ValueError(f"{name} must be between 0 and 1")
    return float(value)


def _load(model):
    root = files("promille_ink").joinpath("models")
    if not root.is_dir():  # Uninstalled source tree and editable installations.
        root = Path(__file__).resolve().parents[2] / "models"
    manifest = json.loads(root.joinpath("manifest.json").read_text(encoding="utf-8"))
    record = manifest[model]
    filename = f"{model}-int8.onnx"
    data = root.joinpath(filename).read_bytes()
    if (filename != record["file"] or len(data) != record["bytes"]
            or sha256(data).hexdigest() != record["sha256"]):
        raise ValueError(f"Model integrity check failed for {filename}")
    return record, data


def verify_models() -> dict:
    """Verify both local weight files against the bundled manifest and return its records."""
    return {key: _load(key)[0] for key in ("original", "textura")}


def session(model, threads):
    options = ort.SessionOptions()
    # Restrict fusions for consistent INT8 dequantization across CPU and WebAssembly.
    options.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_BASIC
    options.intra_op_num_threads = integer("threads", threads, 1, 256)
    options.inter_op_num_threads = 1
    _, data = _load(model)
    return ort.InferenceSession(data, sess_options=options, providers=["CPUExecutionProvider"])


def settings(hand, ink, paper, pixel_size, seed):
    choice("ink", ink, INKS)
    choice("paper", paper, PAPERS)
    choice("pixel_size", pixel_size, PIXEL_SIZES)
    integer("seed", seed, 0, 0xFFFFFFFF)
    # The two final physical ratios before pitch are fixed at 8% solids and 3 seconds.
    v = np.zeros((1, 13), dtype=np.float32)
    v[0, 0 if hand.startswith("textura") else HANDS.index(hand) - 2] = 1
    v[0, 3 + INKS.index(ink)] = 1
    v[0, 7 + PAPERS.index(paper)] = 1
    v[0, 12] = np.log(pixel_size / 25)
    return v


def _hash32(v):
    v = (v ^ (v >> 16)) * np.uint32(0x7FEB352D)
    v = (v ^ (v >> 15)) * np.uint32(0x846CA68B)
    return v ^ (v >> 16)


def _uniform(v):
    return ((_hash32(v) >> 8).astype(np.float64) + 0.5) / 16777216


def grain(x, y, w, h, seed):
    """Four normal noise planes indexed by absolute pixel, shared by all color inks."""
    u = np.arange(x, x + w, dtype=np.uint32)
    v = np.arange(y, y + h, dtype=np.uint32)
    base = _hash32(u ^ _hash32(v[:, None]) ^ np.uint32(seed))
    out = np.empty((1, 4, h, w), dtype=np.float32)
    for i in (0, 2):
        radius = np.sqrt(-2 * np.log(_uniform(base + i)))
        angle = 2 * np.pi * _uniform(base + i + 1)
        out[0, i] = radius * np.cos(angle)
        out[0, i + 1] = radius * np.sin(angle)
    return out


def fields(amount, pixel_size):
    """Coverage, capped interior depth and decaying exterior proximity in NCHW order."""
    out = np.empty((1, 3, *amount.shape), dtype=np.float32)
    out[0, 0] = amount
    inside = out[0, 0] > 0.5
    if not inside.any():
        out[0, 1:] = 0
    elif inside.all():
        out[0, 1] = 4
        out[0, 2] = 1
    else:
        scale = pixel_size / 100
        out[0, 1] = np.minimum(4, distance_transform_edt(inside) * scale)
        out[0, 2] = np.exp(-distance_transform_edt(~inside) * scale)
    return out


def tiles(width, height):
    """Yield padded input boxes, crop slices and destination slices on the 8 px grid."""
    step, margin = 256, 96
    for y in range(0, height, step):
        for x in range(0, width, step):
            right, bottom = min(width, x + step), min(height, y + step)
            left, top = max(0, x - margin), max(0, y - margin)
            w = (min(width, right + margin) - left + 7) & ~7
            h = (min(height, bottom + margin) - top + 7) & ~7
            crop = np.s_[y - top:bottom - top, x - left:right - left]
            dst = np.s_[y:bottom, x:right]
            yield (left, top, w, h), crop, dst


def predict_tile(engine, amount, pixel_size, params, noise):
    data = fields(amount, pixel_size)
    darkness, = engine.run(["dark"], {"fields": data, "settings": params, "noise": noise})
    return darkness[0, 0].clip(0, 1), data[0, 2]
