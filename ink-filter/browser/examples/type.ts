import { createInkFilter, type InkHand, type InkPixels } from "promille-ink-filter";

// Use a transparent canvas. Relative assets here assume the page and
// promille-ink/ directory are siblings.
export async function printWord(word: string, face: string, hand: InkHand) {
  await document.fonts.load("112px " + face, word);
  const source = document.createElement("canvas");
  source.width = 620;
  source.height = 210;
  const ctx = source.getContext("2d")!;
  ctx.font = "112px " + face;
  ctx.fillText(word, 32, 144);
  const filter = await createInkFilter({ hand });
  try {
    const result: HTMLCanvasElement = await filter.render(source, { ink: "lean" });
    return result;
  } finally {
    await filter.dispose();
  }
}

// For an already decoded picture, use raw RGBA output in a module worker.
export async function blackPlate(photo: ImageData, assets: URL): Promise<InkPixels> {
  const filter = await createInkFilter({ assetBase: assets });
  try {
    const { black } = await filter.renderCMYK(photo, { output: "pixels" });
    return black;
  } finally {
    await filter.dispose();
  }
}
