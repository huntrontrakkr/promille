"""Promille Ink. Simulated pen impressions and photographic separations."""

from ._model import HANDS, INKS, PAPERS, PIXEL_SIZES, verify_models
from ._render import CMY, CMYK, RGB, InkFilter

__all__ = ["InkFilter", "CMYK", "CMY", "RGB", "verify_models", "HANDS", "INKS", "PAPERS", "PIXEL_SIZES"]
__version__ = "1.0.0"
