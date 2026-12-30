import { createInkFilter } from "../ink.js";

let filter;
self.onmessage = async ({ data: { hand, method, source, options } }) => {
  try {
    if (!filter || filter.hand !== hand) {
      await filter?.dispose();
      filter = undefined;
      filter = await createInkFilter({ hand, assetBase: new URL("../", import.meta.url) });
    }
    const result = await filter[method](source, {
      ...options, output: "pixels",
      onProgress(done, total) { self.postMessage({ done, total }); }
    });
    const layers = method === "render" ? { ink: result } : result;
    self.postMessage({ layers }, Object.values(layers).map(layer => layer.data.buffer));
  } catch (error) {
    self.postMessage({ error: error.message });
  }
};
