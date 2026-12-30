// Straight (unassociated) RGBA throughout. The colour planes carry the
// source alpha once. Alpha is never multiplied into the CMY × K overprint.
export const channels = {
  ink: ["ink"],
  rgb: ["red", "green", "blue"],
  cmy: ["cyan", "magenta", "yellow"],
  cmyk: ["cyan", "magenta", "yellow", "black"]
};

const clamp = v => Math.min(1, Math.max(0, v));
const byte = v => Math.floor(255 * clamp(v) + 0.5);
const srgb = l => l <= 0.0031308 ? 12.92 * l : 1.055 * l ** (1 / 2.4) - 0.055;
const sheet = [0.92158, 0.87962, 0.79130];
const liquid = [0.00802, 0.00700, 0.01298];
const white = sheet.map(srgb);
const black = liquid.map(srgb);

function image(width, height) {
  return { width, height, data: new Uint8ClampedArray(4 * width * height) };
}

export function allocate({ width, height }, mode) {
  if (mode === "ink") return { ink: image(width, height) };
  const names = ["composite", ...channels[mode]];
  if (mode === "cmyk") names.push("cmy");
  return Object.fromEntries(names.map(name => [name, image(width, height)]));
}

// Maximum black in display RGB. The brightest channel defines black, and
// all residual colour disappears on neutral greys, including pure black.
function amount(data, i, mode, channel, mask) {
  const alpha = data[i + 3];
  if (alpha === 0) return 0;
  if (mode === "ink") {
    if (mask === "alpha") return alpha / 255;
    const luma = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
    return (1 - luma) * alpha / 255;
  }
  if (mode !== "cmyk") return 1 - data[i + channel] / 255;
  const peak = Math.max(data[i], data[i + 1], data[i + 2]);
  if (channel === 3) return 1 - peak / 255;
  return peak ? 1 - data[i + channel] / peak : 0;
}

export function footprint(source, tile, mode, channel, mask) {
  const { width, height, data } = source;
  const { left, top, w, h } = tile;
  const values = new Float32Array(w * h);
  for (let y = top; y < Math.min(top + h, height); y++) {
    let p = (y - top) * w;
    for (let x = left; x < Math.min(left + w, width); x++) {
      values[p++] = amount(data, (y * width + x) * 4, mode, channel, mask);
    }
  }
  return values;
}

function paintInk(data, i, dark, paper) {
  // Mix light on the paper in linear space, then undo that paper in
  // display space to make a transparent overlay with straight RGB.
  let alpha = 0;
  const r = srgb(sheet[0] + dark * (liquid[0] - sheet[0]));
  const g = srgb(sheet[1] + dark * (liquid[1] - sheet[1]));
  const b = srgb(sheet[2] + dark * (liquid[2] - sheet[2]));
  if (paper) {
    alpha = 1;
  } else {
    alpha = clamp(Math.max(
      (white[0] - r) / (white[0] - black[0]),
      (white[1] - g) / (white[1] - black[1]),
      (white[2] - b) / (white[2] - black[2])
    ));
  }
  data[i + 3] = byte(alpha);
  if (!data[i + 3]) return;
  data[i] = byte((r - white[0] * (1 - alpha)) / alpha);
  data[i + 1] = byte((g - white[1] * (1 - alpha)) / alpha);
  data[i + 2] = byte((b - white[2] * (1 - alpha)) / alpha);
}

export function paint(source, tile, mode, channel, options, layers, inputs, dark) {
  const { width, data } = source;
  const { left, top, w, h, x, y, x1, y1 } = tile;
  const { inkMix, background } = options;
  const plate = layers[channels[mode][channel]].data;
  const group = (layers.cmy ?? layers.composite)?.data;
  const paper = background === "paper";
  for (let row = y; row < y1; row++) {
    let t = (row - top) * w + x - left;
    for (let col = x; col < x1; col++, t++) {
      const i = (row * width + col) * 4;
      const prediction = dark ? clamp(dark[t]) : 0;
      if (mode === "ink") {
        if (!paper && (!inputs || inputs[t + 2 * w * h] === 0)) continue;
        paintInk(plate, i, prediction, paper);
        continue;
      }
      const alpha = data[i + 3];
      if (alpha === 0) continue;
      const sourceInk = amount(data, i, mode, channel);
      const density = sourceInk === 0 && mode !== "rgb" ? 0 : prediction;
      const value = byte(1 - (sourceInk + (density - sourceInk) * inkMix));
      plate[i + 3] = alpha;
      if (channel < 3) {
        if (mode !== "rgb") plate[i] = plate[i + 1] = plate[i + 2] = 255;
        plate[i + channel] = group[i + channel] = value;
        group[i + 3] = alpha;
      } else {
        plate[i] = plate[i + 1] = plate[i + 2] = value;
        const composite = layers.composite.data;
        for (let c = 0; c < 3; c++) {
          // Overprint the *exported* eight-bit transmissions so users can
          // reassemble the very same print from the plates.
          composite[i + c] = Math.floor((group[i + c] * value + 127) / 255);
        }
        composite[i + 3] = alpha;
      }
    }
  }
}
