#!/usr/bin/env node
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const [destination, demo, ...extra] = process.argv.slice(2);
if (!destination || destination.startsWith("-") || (demo && demo !== "--example") || extra.length) {
  console.error("Usage: promille-ink-assets <static-directory> [--example]");
  process.exitCode = 1;
} else {
  const here = dirname(fileURLToPath(import.meta.url));
  const require = createRequire(import.meta.url);
  const target = resolve(destination);
  const dist = dirname(require.resolve("onnxruntime-web/wasm"));
  // In a checkout the Python and JS projects share one set of models.
  const models = existsSync(join(here, "models")) ? join(here, "models") : join(here, "../models");
  const manifest = JSON.parse(await readFile(join(models, "manifest.json"), "utf8"));
  const files = new Map();
  for (const name of ["ink.js", "fields.js", "plates.js", "hatch.js", "ink.d.ts", "LICENSE"]) {
    files.set(name, join(here, name));
  }
  for (const group of ["original", "textura"]) {
    const name = group + "-int8.onnx";
    const source = join(models, name);
    const digest = createHash("sha256").update(await readFile(source)).digest("hex");
    if (manifest[group]?.file !== name || manifest[group].sha256 !== digest) {
      throw new Error("Model does not match the manifest: " + name);
    }
    files.set("models/" + name, source);
  }
  files.set("models/manifest.json", join(models, "manifest.json"));
  for (const name of ["ort.wasm.min.mjs", "ort-wasm-simd-threaded.mjs", "ort-wasm-simd-threaded.wasm"]) {
    files.set("ort/" + name, join(dist, name));
  }
  if (demo) {
    for (const name of ["index.html", "example.css", "example.js", "worker.js"]) {
      files.set("examples/" + name, join(here, "examples", name));
    }
  }
  for (const [name, source] of files) {
    const output = join(target, name);
    await mkdir(dirname(output), { recursive: true });
    if (source !== output) await copyFile(source, output);
  }
  // Runtime Web carries its own MIT notice. Keep that attribution beside
  // the three runtime files when they are deployed as static assets.
  const mit = await readFile(join(here, "LICENSE"), "utf8");
  await writeFile(join(target, "ort/LICENSE"), mit.replace(
    /^Copyright .*$/m, "Copyright (c) Microsoft Corporation. All rights reserved."
  ));
  console.log("Promille ink assets ready in " + destination);
  if (demo) console.log("Serve this directory over HTTP and open examples/.");
}
