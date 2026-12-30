import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import * as runtime from "onnxruntime-web";
import { createInkFilter } from "../ink.js";
import { fields, noise, tiles } from "../fields.js";

const models = new URL(existsSync(new URL("../models/", import.meta.url)) ? "../models/" : "../../models/", import.meta.url);
const requests = new Set();
const server = createServer(async (request, response) => {
  if (!/^\/models\/(textura|original)-int8\.onnx$/.test(request.url)) {
    response.writeHead(404).end();
    return;
  }
  requests.add(request.url);
  try {
    response.end(await readFile(new URL(request.url.slice(8), models)));
  } catch {
    response.writeHead(404).end();
  }
});
const init = { runtime };
before(async () => {
  runtime.env.wasm.numThreads = 1;
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  init.assetBase = "http://127.0.0.1:" + server.address().port;
});
after(() => {
  server.close();
  server.closeAllConnections();
});

function sample(width = 73, height = 55) {
  const data = new Uint8ClampedArray(4 * width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      data.set([
        Math.floor(255 * x / (width - 1)), Math.floor(255 * y / (height - 1)),
        (x * 21 + y * 19) % 256, (x - 36) ** 2 + (y - 27) ** 2 < 500 ? 255 : (x + y) % 3 * 100
      ], 4 * (width * y + x));
    }
  }
  return { width, height, data };
}

test("the exact distance transform matches exhaustive search", () => {
  const w = 17, h = 11, n = w * h;
  const coverage = Float32Array.from({ length: n }, (_, i) => (i * 31 % 87) / 86);
  for (const source of [coverage, new Float32Array(n), new Float32Array(n).fill(1)]) {
    const data = fields(source, w, h, 25);
    for (let i = 0; i < n; i++) {
      let mark = Infinity, paper = Infinity;
      for (let j = 0; j < n; j++) {
        const d = Math.hypot(i % w - j % w, Math.floor(i / w) - Math.floor(j / w)) / 4;
        if (source[j] > 0.5) mark = Math.min(mark, d);
        else paper = Math.min(paper, d);
      }
      assert.equal(data[i], source[i]);
      assert.equal(data[i + n], Math.fround(Math.min(4, paper)));
      assert.equal(data[i + 2 * n], Math.fround(Math.exp(-mark)));
    }
  }
});

test("adjacent tiles share identical grain and keep the pooling grid aligned", () => {
  const [a, b] = tiles(321, 47);
  const z1 = noise(a, 0xffffffff), z2 = noise(b, 0xffffffff);
  for (const v of [a.w, a.h, b.left, b.w, b.h]) assert.equal(v % 8, 0);
  for (let i = 0; i < 4 * a.h; i++) {
    for (let x = b.left; x < a.w; x++) {
      assert.equal(z1[i * a.w + x], z2[i * b.w + x - b.left]);
    }
  }
});

test("both quantized models run with repeatable grain, hatching and CMYK overprint", async () => {
  const src = sample();
  const original = src.data.slice();
  for (const [hand, model, expected] of [
    ["textura", "textura", 467067], ["pointed", "original", 347590]
  ]) {
    const filter = await createInkFilter({ ...init, hand });
    try {
      assert.equal(filter.model, model);
      const options = { output: "pixels" };
      const [a, b] = await Promise.all([filter.render(src, options), filter.render(src, options)]);
      assert.deepEqual(a, b);
      const sum = a.data.reduce((s, v, i) => i % 4 === 3 ? s + v : s, 0);
      assert(Math.abs(sum - expected) < 80, "reference alpha coverage changed");
      assert.notDeepEqual(a.data, (await filter.render(src, { ...options, seed: 9 })).data);
      assert.notDeepEqual(a.data, (await filter.render(src, { ...options, strokes: "hatch" })).data);
      assert.deepEqual(a, await filter.render(src, { ...options, strokes: "hatch", strokeOpacity: 0 }));
      const steps = [];
      const plates = await filter.renderCMYK(src, { ...options, onProgress: (i, n) => steps.push([i, n]) });
      assert.deepEqual(steps, [[1,4],[2,4],[3,4],[4,4]]);
      const { cyan, magenta, yellow, black, cmy, composite } = plates;
      for (let i = 0; i < src.data.length; i += 4) {
        const alpha = src.data[i + 3];
        for (const { data } of Object.values(plates)) {
          assert.equal(data[i + 3], alpha);
          if (!alpha) assert.equal(data[i] + data[i + 1] + data[i + 2], 0);
        }
        for (let c = 0; c < 3; c++) {
          assert.equal(cmy.data[i + c], [cyan, magenta, yellow][c].data[i + c]);
          assert.equal(black.data[i], black.data[i + c]);
          assert.equal(composite.data[i + c], Math.round(cmy.data[i + c] * black.data[i] / 255));
        }
      }
    } finally {
      await filter.dispose();
    }
  }
  assert.deepEqual(requests, new Set(["/models/original-int8.onnx", "/models/textura-int8.onnx"]));
  assert.deepEqual(src.data, original);
});

test("zero ink share preserves all visible colours and CMYK puts neutrals on K", async () => {
  const filter = await createInkFilter(init);
  const src = sample();
  const options = { output: "pixels" };
  try {
    for (const method of ["renderCMYK", "renderCMY", "renderRGB"]) {
      const { composite } = await filter[method](src, { ...options, inkMix: 0 });
      for (let i = 0; i < src.data.length; i++) {
        assert.equal(composite.data[i], src.data[i | 3] ? src.data[i] : 0);
      }
    }
    const grey = new Uint8Array(4 * 19);
    for (let i = 0; i < 19; i++) {
      const v = Math.round(i / 18 * 255);
      grey.set([v,v,v,255], i * 4);
    }
    const p = await filter.renderCMYK({ width: 19, height: 1, data: grey }, options);
    assert(p.cmy.data.every(v => v === 255));
    assert.deepEqual(p.black.data, p.composite.data);
    const { composite: rgb } = await filter.renderRGB(src, options);
    const { composite: cmy } = await filter.renderCMY(src, options);
    assert.notDeepEqual(rgb.data, cmy.data);
  } finally {
    await filter.dispose();
  }
});

test("invalid inputs, cancellation and disposal leave the session in a known state", async () => {
  const src = sample(257, 9);
  const filter = await createInkFilter({ ...init, hand: "textura-colophon" });
  assert.equal(filter.model, "textura");
  const options = { output: "pixels" };
  await assert.rejects(createInkFilter({ ...init, hand: "unknown" }), RangeError);
  await assert.rejects(filter.render({ ...src, width: 11 }, options), TypeError);
  for (const input of [{ ink: "incorrect" }, { pixelSize: 19 }, { seed: -1 }, { paper: "wax" },
      { strokeOpacity: 1.1 }, { strokes: "random" }, { output: "invalid" }]) {
    await assert.rejects(filter.render(src, { ...options, ...input }), RangeError);
  }
  await assert.rejects(filter.renderCMYK(src, { ...options, inkMix: NaN }), RangeError);
  const stop = new AbortController();
  await assert.rejects(filter.render(src, {
    ...options, signal: stop.signal,
    onProgress(done, total) { assert.equal(total, 2); assert.equal(done, 1); stop.abort(); }
  }), { name: "AbortError" });
  const work = filter.render(src, { ...options, mask: "luminance", background: "paper" });
  const teardown = filter.dispose();
  assert.equal(teardown, filter.dispose());
  assert((await work).data.every((v, i) => i % 4 !== 3 || v === 255));
  await teardown;
  await assert.rejects(filter.render(src, options), /disposed/);
});
