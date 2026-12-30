# Promille Ink Filter

Give lettering a ragged dry edge, draw soft pools of ink into a shape, or print a photograph in separate colors. The filter learns how ink settles on paper from simulated pen strokes. It works on pixels, so it accepts lettering from any font.

![Two cherries in the source image, in one hatched ink, and in a four-ink overprint](examples/proof.png)

*Left to right — the source drawing, a lean broad pen with hatching, and a CMYK overprint. [Run the example](examples/proof.py) to make all three and inspect the plates.*

The [Python library](#python) and [browser library](browser/README.md) run the same two small ONNX models. Each contains 374,913 learned parameters stored as signed 8-bit integers. Both are included. Inference runs locally, with no service or model download.

## Python

Use Python 3.10 or newer. From the extracted source directory, run

```sh
python -m pip install .
promille-ink --verify
python examples/proof.py
```

If you downloaded the wheel instead, install it with `python -m pip install ./promille_ink_filter-1.0.0-py3-none-any.whl`. The wheel includes the models and command-line tool. The source archive also includes examples and tests.

### Ink a drawing

```python
from PIL import Image
from promille_ink import InkFilter

pen = InkFilter(hand="pointed")
with Image.open("scan.png") as source:
    result = pen.render(source, mask="luminance", ink="lean", paper="writing")
result.save("ink.png")
```

Use `mask="alpha"` for shapes on a transparent background. This is the library default. Use `mask="luminance"` for dark marks on white paper, since an opaque image has full alpha everywhere. Add `background="paper"` for warm paper, or leave the background transparent. Try `strokes="hatch"` for curved pen marks that turn along the edges.

`InkFilter` accepts a Pillow image or a NumPy `uint8` array of shape `(height, width, 3)` or `(height, width, 4)` in RGB or straight RGBA order. It returns Pillow RGBA images of the same dimensions. Reuse one instance for a series. To obtain the raw neural prediction, pass a 2D array of coverage values between 0 and 1 to `pen.predict(coverage)`. The result is a 2D float32 map with 0 for paper and 1 for black.

### Print a photograph

```python
from PIL import Image, ImageOps
from promille_ink import InkFilter

pen = InkFilter(hand="broad")
with Image.open("photo.jpg") as source:
    image = ImageOps.exif_transpose(source).convert("RGB")
run = pen.render_cmyk(image, ink_mix=0.4)
run.composite.save("print.png")
run.cmy.save("before-black.png")
run.black.save("black.png")
for name in ("cyan", "magenta", "yellow"):
    getattr(run, name).save(name + ".png")
```

All plates are display images with the original alpha. Use an sRGB source. The effect simulates overprinting in display RGB and does not create a press profile or printer-ready CMYK file. Start with a smaller copy of a photograph. Four color passes require more work and memory than a single ink.

| Python call | Browser call | Results |
| --- | --- | --- |
| `render` | `render` | One ink on transparent or opaque paper |
| `render_cmyk` | `renderCMYK` | `composite`, `cyan`, `magenta`, `yellow`, `black` and `cmy` before K |
| `render_cmy` | `renderCMY` | `composite`, `cyan`, `magenta` and `yellow` with no K |
| `render_rgb` | `renderRGB` | `composite`, `red`, `green` and `blue` light layers |

### Command line

```sh
promille-ink scan.png ink.png --mask luminance --hand pointed --ink lean
promille-ink mark.png drawing.png --strokes hatch --background paper
promille-ink photo.jpg print.png --mode cmyk --plates plates --ink-mix 0.4
promille-ink --help
```

The command line selects luminance for opaque images and alpha for images with transparency. You can override that choice with `--mask`. Choose fresh output filenames, since the tool writes to the requested paths. Use `python -m promille_ink` if the executable is outside your shell path.

## Browser

Install the local npm archive and copy the two models and the WebAssembly runtime to your static directory.

```sh
npm install ./promille-ink-filter-1.0.0.tgz
npx promille-ink-assets public/promille-ink --example
```

After serving `public/` over HTTP, open `/promille-ink/examples/`. For an existing project, pass a canvas, decoded image, or RGBA pixel buffer to the ES module.

```js
import { createInkFilter } from "promille-ink-filter";

const pen = await createInkFilter({hand: "textura", assetBase: "./promille-ink/"});
try {
  const {composite, black} = await pen.renderCMYK(photo, {inkMix: 0.4});
  document.body.append(composite, black);
} finally {
  await pen.dispose();
}
```

See the [browser guide](browser/README.md) for plain ES modules, workers, TypeScript and direct use from this source tree.

## Controls

| Option | Values | Default |
| --- | --- | --- |
| `hand` on construction | `textura`, `textura-colophon`, `broad`, `pointed`, `fountain` | `textura` |
| `ink` | `normal`, `flooded`, `lean`, `dry` | `normal` |
| `paper` | `writing`, `hard`, `copy` | `hard` |
| `pixel_size` / `pixelSize` | 20, 25, 30 or 40 micrometers per source pixel | 25 |
| `seed` | Integer from 0 to 4,294,967,295 | 7 |
| `ink_mix` / `inkMix` for color | 0 for source tone through 1 for the full ink prediction | 0.5 |
| `mask` for one ink | `alpha`, `luminance` | `alpha` |
| `background` for one ink | `transparent`, `paper` | `transparent` |
| `strokes` for one ink | `none`, `hatch` | `none` |
| `stroke_opacity` / `strokeOpacity` | 0 to 1 | 0.75 |

A 120-pixel letter at 25 micrometers per pixel stands 3 mm tall in the simulation. Changing the pitch changes the scale of grain relative to the drawing. Changing the seed moves that grain. The two Textura hands share a model and broad pen setting. The other three choices use the Original model with different pen settings.

## Verification and terms

From this source directory, install the optional graph checker and run the Python tests.

```sh
python -m pip install ".[verify]"
python -m unittest discover -s tests -v
```

The [model card](MODEL_CARD.md) describes training inputs, quantization, measured differences and limitations. The [manifest](models/manifest.json) records the model sizes and SHA-256 checksums.

The [MIT license](LICENSE) covers the Promille Ink Filter code, examples, documentation and both bundled quantized models, including their weights. Dependencies retain their own licenses. Promille fonts are a separate project under the SIL Open Font License and are not included here.
