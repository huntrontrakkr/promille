"""Small deterministic tests with real inference, no external images or fonts."""

import contextlib
import io
from pathlib import Path
import tempfile
import unittest

import numpy as np
from PIL import Image

from promille_ink import InkFilter, _model, verify_models
from promille_ink.cli import main


def mark():
    y, x = np.mgrid[:48, :64]
    r2 = (x - 30) ** 2 + (y - 23) ** 2
    return ((r2 < 18**2) & (r2 > 11**2)) | ((x > 31) & (x < 54) & (y > 20) & (y < 26))


def color():
    y, x = np.mgrid[:55, :73]
    a = np.where((x - 36) ** 2 + (y - 27) ** 2 < 500, 255, (x + y) % 3 * 100)
    return np.stack([255 * x // 72, 255 * y // 54, (x * 21 + y * 19) % 256, a], axis=2).astype(np.uint8)


class InkTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.f = InkFilter()

    def test_checksums_and_hands(self):
        checks = verify_models()
        self.assertEqual(set(checks), {"textura", "original"})
        self.assertNotEqual(checks["textura"]["sha256"], checks["original"]["sha256"])
        # Means allow for small floating-point differences across CPU kernels.
        expected = {"textura": 0.281243, "textura-colophon": 0.281243,
                    "broad": 0.310236, "pointed": 0.230523, "fountain": 0.152893}
        for hand, mean in expected.items():
            with self.subTest(hand=hand):
                dark = InkFilter(hand).predict(mark())
                self.assertEqual(dark.dtype, np.float32)
                self.assertEqual(dark.shape, mark().shape)
                self.assertAlmostEqual(float(dark.mean()), mean, delta=0.0005)
                self.assertTrue(np.isfinite(dark).all() and dark.min() >= 0 and dark.max() <= 1)

    def test_seed_and_conditions(self):
        base = self.f.predict(mark())
        np.testing.assert_array_equal(base, self.f.predict(mark(), seed=7))
        for opts in ({"seed": 0xFFFFFFFF}, {"ink": "dry"}, {"paper": "copy"}, {"pixel_size": 40}):
            self.assertGreater(np.abs(base - self.f.predict(mark(), **opts)).mean(), 0.0001)

    def test_reject_bad_options(self):
        for args in ({"hand": "brush"}, {"threads": 0}, {"threads": True}):
            with self.assertRaises(ValueError):
                InkFilter(**args)
        for args in ({"ink": "red"}, {"paper": "card"}, {"seed": -1}, {"seed": 2**32},
                     {"seed": True}, {"seed": 1.2}, {"pixel_size": 21}, {"mask": "blue"},
                     {"background": "blue"}, {"strokes": "dash"}, {"stroke_opacity": -1}):
            with self.assertRaises(ValueError):
                self.f.render(color(), **args)
        for mix in (-0.1, 1.1, np.nan, True):
            with self.assertRaises(ValueError):
                self.f.render_cmyk(color(), ink_mix=mix)
        for a in (np.array([[]]), [[-1]], [[np.nan]], [[1.1]], np.ones((2, 3, 4))):
            with self.assertRaises(ValueError):
                self.f.predict(a)
        with self.assertRaises(ValueError):
            self.f.render(np.zeros((4, 5, 3), np.float32))

    def test_blank_paper_and_overlay(self):
        clear = np.zeros((1, 3, 4), np.uint8)
        blank = self.f.render(clear, background="paper")
        self.assertEqual(blank.getpixel((0, 0)), (246, 241, 230, 255))
        self.assertIsNone(self.f.render(clear).getbbox())
        self.assertIsNone(self.f.render(Image.new("L", (20, 14), 255), mask="luminance").getbbox())
        rgba = color()
        overlay = self.f.render(rgba)
        paper = self.f.render(rgba, background="paper")
        backdrop = Image.new("RGBA", paper.size, blank.getpixel((0, 0)))
        restored = Image.alpha_composite(backdrop, overlay)
        self.assertLessEqual(np.abs(np.asarray(restored).astype(int) - np.asarray(paper)).max(), 2)

    def test_alpha_and_luminance(self):
        grey = Image.fromarray((~mark()).astype(np.uint8) * 255)
        rgba = np.zeros((*mark().shape, 4), np.uint8)
        rgba[..., 3] = mark().astype(np.uint8) * 255
        a = self.f.render(grey, mask="luminance")
        b = self.f.render(rgba)
        np.testing.assert_allclose(np.asarray(a), np.asarray(b), atol=1)
        self.assertEqual(a.mode, "RGBA")
        self.assertGreater(np.asarray(a)[..., 3].max(), 180)

    def test_hatch_is_local_and_optional(self):
        src = color()
        basic = np.asarray(self.f.render(src))
        hatch = np.asarray(self.f.render(src, strokes="hatch"))
        self.assertGreater(np.count_nonzero(hatch != basic), 100)
        np.testing.assert_array_equal(self.f.render(src, strokes="hatch", stroke_opacity=0), basic)
        np.testing.assert_array_equal(self.f.render(src, strokes="hatch"), hatch)
        np.testing.assert_array_equal(hatch[src[..., 3] == 0], basic[src[..., 3] == 0])

    def test_color_recombination(self):
        src = color()
        before = src.copy()
        result = self.f.render_cmyk(src)
        for layer in result:
            data = np.asarray(layer)
            np.testing.assert_array_equal(data[..., 3], src[..., 3])
            self.assertFalse(data[src[..., 3] == 0].any())
        group = np.asarray(result.cmy)[..., :3].astype(np.uint16)
        k = np.asarray(result.black)[..., :3]
        np.testing.assert_array_equal(np.asarray(result.composite)[..., :3], (group * k + 127) // 255)
        for c, name in enumerate(("cyan", "magenta", "yellow")):
            np.testing.assert_array_equal(np.asarray(getattr(result, name))[..., c], group[..., c])
        self.assertGreater(np.abs(np.asarray(result.composite, float) - np.asarray(
            self.f.render_cmyk(src, ink_mix=0).composite)).mean(), 1)
        np.testing.assert_array_equal(before, src)

    def test_neutrals(self):
        grey = Image.fromarray(np.tile(np.arange(0, 256, 4).astype(np.uint8), (16, 1)))
        result = self.f.render_cmyk(grey)
        self.assertEqual(np.asarray(result.cmy).min(), 255)
        np.testing.assert_array_equal(result.black, result.composite)
        for render in (self.f.render_rgb, self.f.render_cmy):
            pic = np.asarray(render(grey).composite)
            np.testing.assert_array_equal(pic[..., 0], pic[..., 1])
            np.testing.assert_array_equal(pic[..., 1], pic[..., 2])

    def test_zero_mix(self):
        src = color()
        src[src[..., 3] == 0] = 0
        for render in (self.f.render_rgb, self.f.render_cmy, self.f.render_cmyk):
            pic = render(src, ink_mix=0).composite
            np.testing.assert_allclose(np.asarray(pic), src, atol=1)

    def test_tile_matches_whole_image(self):
        # A non-aligned right edge and a stroke through the first tile boundary.
        y, x = np.mgrid[:57, :377]
        mask = ((x % 38 < 12) | (np.abs(y - 24 + np.sin(x / 17) * 11) < 5)).astype(np.float32)
        padded = np.pad(mask, ((0, 7), (0, 7)))
        direct, _ = _model.predict_tile(
            self.f._engine, padded, 25, _model.settings("textura", "normal", "hard", 25, 7),
            _model.grain(0, 0, 384, 64, 7))
        np.testing.assert_allclose(self.f.predict(mask), direct[:57, :377], atol=0.00005)

    def test_cli(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            source = root / "input.png"
            output = root / "print.png"
            Image.fromarray(color()).save(source)
            self.assertEqual(main([str(source), str(output), "--mode", "cmyk",
                                   "--plates", str(root / "inks")]), 0)
            self.assertEqual({p.stem for p in (root / "inks").glob("*.png")},
                             {"cyan", "magenta", "yellow", "black", "cmy"})
            with Image.open(output) as pic:
                np.testing.assert_array_equal(pic, self.f.render_cmyk(color()).composite)
            with self.assertRaises(SystemExit), contextlib.redirect_stderr(io.StringIO()):
                main([str(source), str(source)])


if __name__ == "__main__":
    unittest.main()
