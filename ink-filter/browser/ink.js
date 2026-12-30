import { fields, hands, noise, papers, settings, supplies, tiles, tileSize } from "./fields.js";
import { allocate, channels, footprint, paint } from "./plates.js";
import { hatch } from "./hatch.js";

function oneOf(label, value, options) {
  if (!options.includes(value)) throw new RangeError(label + " must be one of " + options.join(", ") + ".");
}

function validate(options) {
  const config = {
    ink: "normal", paper: "hard", pixelSize: 25, seed: 7, inkMix: 0.5,
    background: "transparent", mask: "alpha", strokes: "none", strokeOpacity: 0.75,
    output: "canvas", ...options
  };
  oneOf("ink", config.ink, supplies);
  oneOf("paper", config.paper, papers);
  oneOf("pixelSize", config.pixelSize, [20, 25, 30, 40]);
  oneOf("background", config.background, ["transparent", "paper"]);
  oneOf("mask", config.mask, ["alpha", "luminance"]);
  oneOf("strokes", config.strokes, ["none", "hatch"]);
  if (!Number.isFinite(config.strokeOpacity) || config.strokeOpacity < 0 || config.strokeOpacity > 1) {
    throw new RangeError("strokeOpacity must be between 0 and 1.");
  }
  oneOf("output", config.output, ["canvas", "pixels"]);
  if (!Number.isInteger(config.seed) || config.seed < 0 || config.seed > 0xffffffff) {
    throw new RangeError("seed must be an unsigned 32-bit integer.");
  }
  if (!Number.isFinite(config.inkMix) || config.inkMix < 0 || config.inkMix > 1) {
    throw new RangeError("inkMix must be between 0 and 1.");
  }
  if (config.onProgress !== undefined && typeof config.onProgress !== "function") {
    throw new TypeError("onProgress must be a function.");
  }
  if (config.output === "canvas" && !globalThis.document) {
    throw new Error("For a worker or Node, set output to 'pixels'.");
  }
  return config;
}

function canvas(width, height) {
  const el = globalThis.document ? document.createElement("canvas") : new OffscreenCanvas(width, height);
  el.width = width;
  el.height = height;
  const ctx = el.getContext("2d");
  if (!ctx) throw new Error("A 2D drawing context is required.");
  return ctx;
}

function read(source) {
  const width = source?.naturalWidth ?? source?.width;
  const height = source?.naturalHeight ?? source?.height;
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 1 || height < 1 ||
      !Number.isSafeInteger(width * height * 4)) {
    throw new TypeError("A decoded image, canvas or RGBA buffer with positive dimensions is required.");
  }
  if (source.data !== undefined) {
    const data = source.data;
    if (!(data instanceof Uint8Array || data instanceof Uint8ClampedArray) || data.length !== 4 * width * height) {
      throw new TypeError("Expected width × height × 4 unsigned RGBA bytes.");
    }
    return { width, height, data };
  }
  const ctx = canvas(width, height);
  ctx.drawImage(source, 0, 0);
  return ctx.getImageData(0, 0, width, height);
}

function display({ width, height, data }) {
  const ctx = canvas(width, height);
  ctx.putImageData(new ImageData(data, width, height), 0, 0);
  return ctx.canvas;
}

async function runtimeAt(base) {
  const directory = new URL("ort/", base);
  const url = new URL("ort.wasm.min.mjs", directory).href;
  const ort = await import(/* webpackIgnore: true */ /* @vite-ignore */ url);
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmPaths = directory.href;
  return ort;
}

async function predict(ort, session, tile, inputs, grain, pen, apply) {
  const { w, h } = tile;
  const feeds = {
    fields: new ort.Tensor("float32", inputs, [1, 3, h, w]),
    noise: new ort.Tensor("float32", grain, [1, 4, h, w]),
    settings: new ort.Tensor("float32", pen, [1, 13])
  };
  let dark;
  try {
    ({ dark } = await session.run(feeds));
    if (!dark || dark.data.length !== w * h) throw new Error("Unexpected ink model output.");
    apply(dark.data);
  } finally {
    dark?.dispose();
    for (const t of Object.values(feeds)) t.dispose();
  }
}

async function draw(ort, session, hand, source, mode, options) {
  const config = validate(options);
  const { ink, paper, pixelSize, seed, signal, onProgress } = config;
  signal?.throwIfAborted();
  const input = read(source);
  const { width, height } = input;
  const pen = settings(hand, ink, paper, pixelSize);
  const layers = allocate(input, mode);
  const passes = channels[mode].length;
  const total = passes * Math.ceil(width / tileSize) * Math.ceil(height / tileSize);
  let done = 0;
  for (const tile of tiles(width, height)) {
    let grain;
    for (let channel = 0; channel < passes; channel++) {
      signal?.throwIfAborted();
      const values = footprint(input, tile, mode, channel, config.mask);
      if ((mode !== "ink" && config.inkMix === 0) || (mode !== "rgb" && !values.some(v => v > 0))) {
        paint(input, tile, mode, channel, config, layers, null, null);
      } else {
        const inputFields = fields(values, tile.w, tile.h, pixelSize);
        grain ??= noise(tile, seed);
        await predict(ort, session, tile, inputFields, grain, pen, dark =>
          paint(input, tile, mode, channel, config, layers, inputFields, dark));
      }
      done++;
      onProgress?.(done, total);
    }
  }
  signal?.throwIfAborted();
  if (mode === "ink" && config.strokes === "hatch" && config.strokeOpacity > 0) {
    const bounds = { left: 0, top: 0, w: width, h: height };
    hatch(layers.ink, footprint(input, bounds, mode, 0, config.mask), hand, config);
  }
  if (config.output === "canvas") {
    for (const key of Object.keys(layers)) layers[key] = display(layers[key]);
  }
  return mode === "ink" ? layers.ink : layers;
}

/** Load one quantized model. Reuse the instance for multiple pictures. */
export async function createInkFilter({
  hand = "textura", assetBase = "./promille-ink/", runtime
} = {}) {
  oneOf("hand", hand, hands);
  const base = new URL(assetBase, globalThis.document?.baseURI ?? globalThis.location?.href);
  if (!base.pathname.endsWith("/")) base.pathname += "/";
  const model = hand.startsWith("textura") ? "textura" : "original";
  const url = new URL("models/" + model + "-int8.onnx", base);
  const response = await fetch(url);
  if (!response.ok) throw new Error("Could not load " + url.pathname + " (HTTP " + response.status + ").");
  const bytes = new Uint8Array(await response.arrayBuffer());
  const ort = runtime ?? await runtimeAt(base);
  // Keep the same graph optimization level as the Python renderer.
  const session = await ort.InferenceSession.create(bytes, {
    executionProviders: ["wasm"], graphOptimizationLevel: "basic"
  });
  let queue = Promise.resolve();
  let closed = false;
  function enqueue(source, mode, options) {
    if (closed) return Promise.reject(new Error("This ink filter has been disposed."));
    const job = queue.then(() => draw(ort, session, hand, source, mode, options));
    queue = job.catch(() => {});
    return job;
  }
  return Object.freeze({
    hand, model,
    render: (source, options) => enqueue(source, "ink", options),
    renderRGB: (source, options) => enqueue(source, "rgb", options),
    renderCMY: (source, options) => enqueue(source, "cmy", options),
    renderCMYK: (source, options) => enqueue(source, "cmyk", options),
    dispose() {
      if (!closed) {
        closed = true;
        queue = queue.then(() => session.release());
      }
      return queue;
    }
  });
}
