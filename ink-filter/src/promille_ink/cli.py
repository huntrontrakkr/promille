"""Command-line entry point. All output files are straight RGBA PNGs."""

import argparse
import json
from pathlib import Path

from PIL import Image, ImageOps

from . import HANDS, INKS, PAPERS, PIXEL_SIZES, InkFilter, __version__, verify_models

_LAYERS = {
    "mono": (),
    "rgb": ("red", "green", "blue"),
    "cmy": ("cyan", "magenta", "yellow"),
    "cmyk": ("cyan", "magenta", "yellow", "black", "cmy"),
}


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(prog="promille-ink",
                                     description="Ink a drawing or separate a photo into colored plates.")
    parser.add_argument("source", type=Path, nargs="?", help="input image")
    parser.add_argument("output", type=Path, nargs="?", help="composite PNG to write")
    parser.add_argument("--version", action="version", version=f"%(prog)s {__version__}")
    parser.add_argument("--verify", action="store_true", help="check both local models and exit")
    parser.add_argument("--mode", choices=_LAYERS, default="mono")
    parser.add_argument("--hand", choices=HANDS, default="textura")
    parser.add_argument("--ink", choices=INKS, default="normal")
    parser.add_argument("--paper", choices=PAPERS, default="hard")
    parser.add_argument("--pixel-size", choices=PIXEL_SIZES, default=25, type=int, help="micrometers per pixel")
    parser.add_argument("--seed", type=int, default=7, help="grain seed from 0 to 4294967295")
    parser.add_argument("--threads", type=int, default=2, help="CPU inference threads (default 2)")
    mono = parser.add_argument_group("single ink")
    mono.add_argument("--mask", choices=["alpha", "luminance", "auto"],
                      help="auto uses luminance for opaque images and alpha otherwise")
    mono.add_argument("--background", choices=["transparent", "paper"])
    mono.add_argument("--strokes", choices=["none", "hatch"])
    mono.add_argument("--stroke-opacity", type=float, help="hatch strength from 0 to 1 (default 0.75)")
    photo = parser.add_argument_group("color")
    photo.add_argument("--ink-mix", type=float, help="neural share of ink from 0 to 1 (default 0.5)")
    photo.add_argument("--plates", type=Path, help="directory for individual separation PNGs")
    args = parser.parse_args(argv)
    try:
        if args.verify:
            print(json.dumps(verify_models(), indent=2))
            return 0
        if not args.source or not args.output:
            parser.error("provide a source image and output PNG")
        if args.output.suffix.lower() != ".png":
            parser.error("the output must have a .png extension")
        if args.mode == "mono" and (args.plates is not None or args.ink_mix is not None):
            parser.error("--plates and --ink-mix need --mode rgb, cmy or cmyk")
        if args.mode != "mono" and any(val is not None for val in (
                args.mask, args.background, args.strokes, args.stroke_opacity)):
            parser.error("--mask, --background and stroke settings apply only to mono")
        paths = {"composite": args.output}
        if args.plates:
            paths.update({key: args.plates / (key + ".png") for key in _LAYERS[args.mode]})
        locations = {path.resolve() for path in paths.values()}
        if args.source.resolve() in locations or len(locations) != len(paths):
            parser.error("the input and output files must all be distinct")
        with Image.open(args.source) as original:
            source = ImageOps.exif_transpose(original).convert("RGBA")
        engine = InkFilter(args.hand, threads=args.threads)
        options = dict(ink=args.ink, paper=args.paper, pixel_size=args.pixel_size, seed=args.seed)
        if args.mode == "mono":
            mask = args.mask or "auto"
            if mask == "auto":
                mask = "alpha" if source.getchannel("A").getextrema()[0] < 255 else "luminance"
            opacity = 0.75 if args.stroke_opacity is None else args.stroke_opacity
            picture = engine.render(source, **options, mask=mask, background=args.background or "transparent",
                                    strokes=args.strokes or "none", stroke_opacity=opacity)
            result = {"composite": picture}
        else:
            render = getattr(engine, "render_" + args.mode)
            result = render(source, **options, ink_mix=0.5 if args.ink_mix is None else args.ink_mix)._asdict()
        for key, path in paths.items():
            path.parent.mkdir(parents=True, exist_ok=True)
            result[key].save(path, format="PNG")
        return 0
    except (OSError, ValueError, Image.DecompressionBombError) as exc:
        parser.error(str(exc))
