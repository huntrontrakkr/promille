"""Draw a small botanical study, then print it in one and four inks."""

import argparse
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

from promille_ink import InkFilter


def cherries():
    """A procedural reference image. No fonts, photographs or model downloads."""
    width, height, scale = 340, 248, 3
    shape = (width * scale, height * scale)
    art = Image.new("RGB", shape, "#fcf5e6")
    mask = Image.new("L", shape)
    pen, nib = ImageDraw.Draw(art), ImageDraw.Draw(mask)
    t = np.linspace(0, 1, 120)[:, None]

    def curve(a, b, c, d):
        basis = np.hstack(((1 - t)**3, 3 * (1 - t)**2 * t, 3 * (1 - t) * t**2, t**3))
        return list(map(tuple, np.rint(scale * basis @ np.array([a, b, c, d])).astype(int)))

    def stroke(points, color, size):
        pen.line(points, color, scale * size, joint="curve")
        nib.line(points, 255, scale * size, joint="curve")

    join = (189, 31)
    stroke(curve((107, 140), (152, 118), (171, 70), join), "#73562f", 6)
    stroke(curve((220, 157), (236, 89), (204, 57), join), "#947238", 4)
    edge = curve(join, (126, 7), (86, 45), (48, 75))
    leaf = edge + curve((48, 75), (91, 84), (146, 104), join)
    pen.polygon(leaf, "#465b38")
    nib.polygon(leaf, 255)
    vein = curve(join, (158, 47), (104, 66), (66, 72))
    pen.line(vein, "#dbe1a8", scale * 2)
    nib.line(vein, 0, scale * 2)
    for x, y, radius, hue in ((111, 157, 54, [193, 33, 57]), (219, 174, 49, [157, 32, 59])):
        yy, xx = np.mgrid[:shape[1], :shape[0]] / scale
        u, v = (xx - x) / radius, (yy - y) / radius
        red = u**2 + (v + 0.07 * np.cos(3.6 * u))**2 < 1
        shade = 0.87 - 0.21 * (u + v) - 0.13 * (u**2 + v**2)
        glow = np.exp(-((u + 0.36)**2 + (v + 0.43)**2) / 0.035)
        pixels = np.asarray(art).copy()
        pixels[red] = np.clip(shade[red, None] * hue + glow[red, None] * 155, 0, 255)
        art = Image.fromarray(pixels)
        mark = np.asarray(mask).copy()
        mark[red] = 255
        mark[glow > 0.42] = 0
        mask = Image.fromarray(mark)
    drawing = Image.new("RGBA", shape, "#3b2431")
    drawing.putalpha(mask)
    return tuple(pic.resize((width, height), Image.Resampling.LANCZOS) for pic in (drawing, art))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, nargs="?", default=Path("proof"))
    out = parser.parse_args().output
    out.mkdir(exist_ok=True, parents=True)
    line, color = cherries()
    line.save(out / "mask.png")
    color.save(out / "color.png")
    pen = InkFilter(hand="broad")
    ink = pen.render(line, ink="lean", paper="writing", strokes="hatch", background="paper")
    ink.save(out / "ink.png")
    print_run = pen.render_cmyk(color, ink_mix=0.4)
    for key, image in print_run._asdict().items():
        image.save(out / (key + ".png"))
    strip = Image.new("RGB", (color.width * 3, color.height))
    for index, picture in enumerate((color, ink, print_run.composite)):
        strip.paste(picture, (index * color.width, 0))
    strip.save(out / "proof.png", optimize=True)
    print(f"Open {out / 'ink.png'} and {out / 'composite.png'} to compare the two impressions.")


if __name__ == "__main__":
    main()
