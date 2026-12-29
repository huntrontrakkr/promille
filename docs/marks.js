// Call after loading any one of the seven Promille text faces.
// A few renderers report the right bounds for a mark but paint it at baseline.
// Compare actual ink with the reported upper bound, without checking the user agent.
// No pixel data is retained or sent anywhere.
function promilleNeedsComposites(family) {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 240;
    canvas.height = 240;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return false;
    ctx.font = "110px " + JSON.stringify(family);
    function top(text) {
      ctx.clearRect(0, 0, 240, 240);
      ctx.fillText(text, 25, 205);
      const pixels = ctx.getImageData(0, 0, 240, 240).data;
      for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i] > 65) return Math.floor(i / 960);
      }
      return NaN;
    }
    return [["a", "à"], ["S", "Š"]].every(([base, marked]) => {
      const ascent = ctx.measureText(marked).actualBoundingBoxAscent
                   - ctx.measureText(base).actualBoundingBoxAscent;
      const y = top(base);
      return ascent > 9 && y > 20 && y < 200 && Math.abs(y - top(marked)) < 3;
    });
  } catch (_) {
    return false;
  }
}
