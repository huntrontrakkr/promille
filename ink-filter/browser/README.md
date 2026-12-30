# Promille Ink for the browser

Print a word on transparent paper, try a dry nib on a drawing or pull four separate inks from a photograph. The [interactive example](examples/index.html) uses a module worker, shows the individual plates and saves PNGs.

The library runs two quantized models in ONNX Runtime Web using WebAssembly. Each call uses one model. All processing happens locally. The examples serve their own files and send no image data to a server.

## Try the example

From an unpacked source checkout, run these commands in the `browser` directory with Node 18 or newer.

```sh
npm install
node copy-assets.js public/promille-ink --example
python -m http.server 8000 --directory public --bind 127.0.0.1
```

Open [the local print room](http://127.0.0.1:8000/promille-ink/examples/). The first print uses a small orange illustration. Choose a JPEG, PNG or WebP photograph to see the black plate and three colour plates from your own image.

## Add it to an app

Install the downloaded archive and copy its static assets into your web root.

```sh
npm install ./promille-ink-filter-1.0.0.tgz
npx promille-ink-assets public/promille-ink
```

The asset command checks both model files against their manifest and copies the modules, both models and the WASM runtime files from the installed dependency. Add `--example` to include the print room. Repeat the copy when updating the package. Serve `.mjs` as JavaScript and `.wasm` as `application/wasm`.

```js
import { createInkFilter } from "promille-ink-filter";

const filter = await createInkFilter({ hand: "pointed" });
try {
  const source = document.createElement("canvas");
  source.width = 480;
  source.height = 180;
  const pen = source.getContext("2d");
  pen.font = "italic 96px Georgia, serif";
  pen.fillText("Salut!", 38, 119);
  const proof = await filter.render(source, { ink: "lean", paper: "writing" });
  document.body.append(proof);
} finally {
  await filter.dispose();
}
```

For a plain HTML page, use a module script and import from `"./promille-ink/ink.js"` instead. By default, the directory `./promille-ink/` is relative to the page or worker URL. Pass an explicit `assetBase` if the assets live elsewhere. If your app already configures ONNX Runtime Web for WASM, pass its module as `runtime` and the filter will load just the model from the asset directory.

## Separate a photograph

```js
import { createInkFilter } from "./promille-ink/ink.js";

const photo = document.querySelector("img");
await photo.decode();
const filter = await createInkFilter({ hand: "broad" });
try {
  const { composite, cyan, magenta, yellow, black, cmy } =
    await filter.renderCMYK(photo, { inkMix: 0.55, seed: 12 });
  document.body.append(composite, cyan, magenta, yellow, black, cmy);
} finally {
  await filter.dispose();
}
```

Use an image your page can read through a canvas, such as a local file or same-origin photograph. Each coloured plate gets its own footprint and neural prediction. All plates use the same grain coordinates. Neutral density goes to black. The `cmy` image groups the three colour plates before the black overprint. The result is a visual simulation in display RGB. Use a calibrated colour workflow for physical press separations.

| Method | Output |
| --- | --- |
| `render` | A single ink drawing |
| `renderCMYK` | `composite`, `cyan`, `magenta`, `yellow`, `black`, `cmy` |
| `renderCMY` | `composite`, `cyan`, `magenta`, `yellow` with neutral tones shared across the inks |
| `renderRGB` | `composite`, `red`, `green`, `blue` for additive colour |

## Choose the pen and paper

`createInkFilter({ hand })` selects the model. `textura` (default) and `textura-colophon` use the Textura model with a broad nib. `broad`, `pointed` and `fountain` use the original model. The read-only properties `filter.hand` and `filter.model` show the active choice. Reuse one instance across pictures. Calls run in order and `dispose()` waits for the last queued render before releasing the model.

| Render option | Choices | Default |
| --- | --- | --- |
| `ink` | `normal`, `flooded`, `lean`, `dry` | `normal` |
| `paper` | `writing`, `hard`, `copy` | `hard` |
| `pixelSize` | Physical pixel pitch in µm, 20, 25, 30 or 40 | 25 |
| `seed` | Unsigned 32-bit integer controlling the grain | 7 |
| `mask` · single ink | `alpha` for transparent art, `luminance` for dark ink on a light ground | `alpha` |
| `background` · single ink | `transparent` or `paper` | `transparent` |
| `strokes` · single ink | `none` or `hatch` for a tapered pen overlay | `none` |
| `strokeOpacity` · single ink | Hatching opacity, 0 to 1 | 0.75 |
| `inkMix` · colour | Share of the prediction, 0 to 1. At zero visible pixels keep their original colours. | 0.5 |
| `output` | `canvas` or `pixels` | `canvas` |

At 25 µm per pixel a 3 mm lowercase x-height is 120 pixels. Draw at the desired physical resolution and leave a border for ink to spread. Wait for custom fonts to load before drawing text.

## Pixels, workers and cancellation

Inputs can be a canvas, an OffscreenCanvas, a decoded image, an ImageBitmap, an 8-bit ImageData or a plain `{ width, height, data }` object. Plain buffers use row-major straight RGBA in a Uint8Array or Uint8ClampedArray. Keep a source unchanged until its render resolves. Each output keeps the source dimensions. The default result uses HTML canvases. In a worker, set `output: "pixels"` for plain objects with a Uint8ClampedArray. Raw output preserves the straight RGB values of partially transparent pixels through the entire process.

The model receives the original coverage, two Euclidean distance fields, four seeded noise fields and 13 pen settings. Tiling keeps each inference at most 448 × 448 pixels with 96 pixels of context on either side of a 256-pixel core. Output layers still need memory for the entire picture. A small preview will render much faster than a full-resolution photograph.

Use `onProgress(done, total)` to count completed channel tiles and `signal` to pass an AbortSignal. The signal is checked between model calls. The [example worker](examples/worker.js) keeps the interface responsive. Its host can terminate the worker even during a long inference. See [the TypeScript example](examples/type.ts) for typed canvas and pixel outputs.

## Verify

Run `npm test` from the installed source directory. Tests use a local loopback server, synthetic image data and both actual INT8 models. They exercise the distance transform, grain continuity, hatching, colour reconstruction, cancellation and cleanup.

Released under the [MIT License](LICENSE). ONNX Runtime Web is installed separately.
