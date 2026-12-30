"""Paint a pen impression or recombine RGB, CMY and maximum-black CMYK plates."""

from __future__ import annotations

from typing import NamedTuple

import numpy as np
from PIL import Image

from . import _model as model
from ._hatch import hatch

ImageSource = Image.Image | np.ndarray

_SHEET = np.array([0.92158, 0.87962, 0.79130])
_LIQUID = np.array([0.00802, 0.00700, 0.01298])


class RGB(NamedTuple):
    composite: Image.Image
    red: Image.Image
    green: Image.Image
    blue: Image.Image


class CMY(NamedTuple):
    composite: Image.Image
    cyan: Image.Image
    magenta: Image.Image
    yellow: Image.Image


class CMYK(NamedTuple):
    composite: Image.Image
    cyan: Image.Image
    magenta: Image.Image
    yellow: Image.Image
    black: Image.Image
    cmy: Image.Image


def _source(image):
    if isinstance(image, np.ndarray):
        if image.dtype != np.uint8 or image.ndim != 3 or image.shape[2] not in (3, 4):
            raise ValueError("Expected an H × W × 3 or H × W × 4 uint8 array")
        if 0 in image.shape:
            raise ValueError("The source must have positive width and height")
        if image.shape[2] == 4:
            return image
        image = Image.fromarray(image)
    if not isinstance(image, Image.Image):
        raise TypeError("Provide a Pillow image or a uint8 RGB or RGBA array")
    if not image.width or not image.height:
        raise ValueError("The source must have positive width and height")
    return np.asarray(image.convert("RGBA"))


def _byte(value):
    return np.floor(255 * np.clip(value, 0, 1) + 0.5).astype(np.uint8)


def _srgb(light):
    return np.where(light <= 0.0031308, 12.92 * light, 1.055 * light ** (1 / 2.4) - 0.055)


def _paint(dark, near, background):
    rgb = _srgb(_SHEET + dark[..., None].astype(np.float64) * (_LIQUID - _SHEET))
    out = np.empty((*dark.shape, 4), dtype=np.uint8)
    if background == "paper":
        out[..., :3], out[..., 3] = _byte(rgb), 255
    else:
        # Remove the reference sheet in display space before exporting straight RGBA.
        white, black = _srgb(_SHEET), _srgb(_LIQUID)
        a = np.clip(((white - rgb) / (white - black)).max(-1), 0, 1)
        alpha = a[..., None]
        out[..., 3] = _byte(a)
        out[..., :3] = _byte((rgb - white * (1 - alpha)) / np.where(alpha > 0, alpha, 1))
        out[(near == 0) | (out[..., 3] == 0)] = 0
    return out


def _tile(image, box):
    left, top, w, h = box
    region = image[top:top + h, left:left + w]
    if region.shape[:2] == (h, w):
        return region
    buffer = np.zeros((h, w, *image.shape[2:]), dtype=image.dtype)
    buffer[:region.shape[0], :region.shape[1]] = region
    return buffer


def _amounts(tile, mode):
    rgb = tile[..., :3].astype(np.float64)
    if mode == "cmyk":
        peak = rgb.max(axis=-1, keepdims=True)
        # Neutral pixels put all their density on K. Pure black has no chromatic ink.
        chroma = np.where(peak == 0, 0, 1 - rgb / np.maximum(1, peak))
        values = np.concatenate((chroma, 1 - peak / 255), axis=-1)
    else:
        values = 1 - rgb / 255
    values[tile[..., 3] == 0] = 0
    return values


def _separate(source, channels, mode):
    alpha = source[..., 3]
    empty = alpha == 0

    def plate(rgb):
        out = np.empty(source.shape, np.uint8)
        out[..., :3] = rgb
        out[..., 3] = alpha
        out[empty] = 0
        return Image.fromarray(out)

    plates = []
    for i in range(3):
        tint = np.full((1, 1, 3), 0 if mode == "rgb" else 255, np.uint8)
        layer = np.broadcast_to(tint, channels[..., :3].shape).copy()
        layer[..., i] = channels[..., i]
        plates.append(plate(layer))

    full = plate(channels[..., :3])
    if mode == "rgb":
        return RGB(full, *plates)
    if mode == "cmy":
        return CMY(full, *plates)
    # Overprint exactly the byte-valued transmissions returned for the separate plates.
    k = channels[..., 3:4]
    composite = (channels[..., :3].astype(np.uint16) * k + 127) // 255
    return CMYK(plate(composite), *plates, plate(k), full)


class InkFilter:
    """One reusable local CPU session for a pen hand. No model downloads."""

    def __init__(self, hand: str = "textura", *, threads: int = 2):
        model.choice("hand", hand, model.HANDS)
        self._hand = hand
        self._engine = model.session("textura" if hand.startswith("textura") else "original", threads)

    @property
    def hand(self) -> str:
        return self._hand

    def predict(self, coverage: np.ndarray, *, ink: str = "normal", paper: str = "hard",
                pixel_size: int = 25, seed: int = 7) -> np.ndarray:
        """Turn a 2D [0, 1] coverage map into a float32 darkness map of the same size."""
        params = model.settings(self.hand, ink, paper, pixel_size, seed)
        source = np.asarray(coverage)
        if (source.ndim != 2 or source.size == 0 or source.dtype.kind not in "bfiu"
                or not np.isfinite(source).all() or source.min() < 0 or source.max() > 1):
            raise ValueError("Provide a nonempty 2D coverage map with finite values in [0, 1]")
        result = np.zeros(source.shape, np.float32)
        for box, crop, dst in model.tiles(*source.shape[::-1]):
            amount = _tile(source, box)
            if amount.any():
                noise = model.grain(*box, seed)
                dark, _ = model.predict_tile(self._engine, amount, pixel_size, params, noise)
                result[dst] = dark[crop]
        return result

    def render(self, source: ImageSource, *, mask: str = "alpha", background: str = "transparent",
               ink: str = "normal", paper: str = "hard", pixel_size: int = 25,
               seed: int = 7, strokes: str = "none", stroke_opacity: float = 0.75) -> Image.Image:
        """Paint one ink as straight RGBA. Choose luminance for a dark scan on light paper."""
        model.choice("strokes", strokes, ("none", "hatch"))
        opacity = model.fraction("stroke_opacity", stroke_opacity)
        model.choice("mask", mask, ("alpha", "luminance"))
        model.choice("background", background, ("transparent", "paper"))
        params = model.settings(self.hand, ink, paper, pixel_size, seed)
        source = _source(source)
        overlay = np.zeros(source.shape[:2], np.float32) if strokes == "hatch" and opacity else None
        result = np.zeros(source.shape, np.uint8)
        for box, crop, dst in model.tiles(source.shape[1], source.shape[0]):
            tile = _tile(source, box)
            amount = tile[..., 3].astype(np.float64) / 255
            if mask == "luminance":
                amount *= 1 - (tile[..., :3] @ np.array([0.2126, 0.7152, 0.0722])) / 255
            if overlay is not None:
                overlay[dst] = amount[crop]
            if not amount.any():
                if background == "paper":
                    result[dst] = (*_byte(_srgb(_SHEET)), 255)
                continue
            noise = model.grain(*box, seed)
            dark, near = model.predict_tile(self._engine, amount, pixel_size, params, noise)
            result[dst] = _paint(dark[crop], near[crop], background)
        if overlay is not None:
            hatch(result, overlay, self.hand, pixel_size, seed, opacity)
        return Image.fromarray(result)

    def _color(self, source, mode, ink, paper, pixel_size, seed, ink_mix):
        params = model.settings(self.hand, ink, paper, pixel_size, seed)
        mix = model.fraction("ink_mix", ink_mix)
        source = _source(source)
        h, w = source.shape[:2]
        channels = np.empty((h, w, 4 if mode == "cmyk" else 3), np.uint8)
        for box, crop, dst in model.tiles(w, h):
            tile = _tile(source, box)
            amounts = _amounts(tile, mode)
            noise = None
            for i in range(channels.shape[2]):
                plane = amounts[..., i]
                density = plane[crop]
                if mix and (mode == "rgb" or plane.any()):
                    if noise is None:
                        noise = model.grain(*box, seed)
                    dark, _ = model.predict_tile(self._engine, plane, pixel_size, params, noise)
                    prediction = dark[crop]
                    if mode != "rgb":
                        prediction = np.where(density > 0, prediction, 0)
                    density = density + (prediction - density) * mix
                channels[dst + (i,)] = _byte(1 - density)
        return _separate(source, channels, mode)

    def render_cmyk(self, source: ImageSource, *, ink: str = "normal", paper: str = "hard",
                    pixel_size: int = 25, seed: int = 7, ink_mix: float = 0.5) -> CMYK:
        """Return cyan, magenta, yellow, black, the CMY group and their overprint."""
        return self._color(source, "cmyk", ink, paper, pixel_size, seed, ink_mix)

    def render_cmy(self, source: ImageSource, *, ink: str = "normal", paper: str = "hard",
                   pixel_size: int = 25, seed: int = 7, ink_mix: float = 0.5) -> CMY:
        """Return subtractive CMY plates and their overprint without black generation."""
        return self._color(source, "cmy", ink, paper, pixel_size, seed, ink_mix)

    def render_rgb(self, source: ImageSource, *, ink: str = "normal", paper: str = "hard",
                   pixel_size: int = 25, seed: int = 7, ink_mix: float = 0.5) -> RGB:
        """Return red, green and blue light layers and their additive composite."""
        return self._color(source, "rgb", ink, paper, pixel_size, seed, ink_mix)
