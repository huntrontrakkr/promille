/** A dry impression of a pen at a physical scale. */
export type InkHand = "textura" | "textura-colophon" | "broad" | "pointed" | "fountain";
export type InkModel = "textura" | "original";
export type InkOutput = "canvas" | "pixels";
export type InkRuntime = Pick<typeof import("onnxruntime-web"), "InferenceSession" | "Tensor">;

export interface InkFilterOptions {
  /** Defaults to textura. Both Textura hands use the Textura model. */
  hand?: InkHand;
  /** Static directory containing models/ and ort/. Defaults to ./promille-ink/. */
  assetBase?: string | URL;
  /** Supply a preconfigured ONNX Runtime Web instance instead of loading ort/. */
  runtime?: InkRuntime;
}

/** Row-major, straight 8-bit sRGB and alpha. The source is never written to. */
export interface InkSourcePixels {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8Array | Uint8ClampedArray;
}

export interface InkPixels extends InkSourcePixels {
  readonly data: Uint8ClampedArray & { readonly buffer: ArrayBuffer };
}

type ElementType<K extends string> =
  typeof globalThis extends Record<K, { prototype: infer El }> ? El : never;
type Canvas = ElementType<"HTMLCanvasElement">;
export type InkSource = Canvas | ElementType<"HTMLImageElement"> |
  OffscreenCanvas | ImageBitmap | ImageData | InkSourcePixels;

interface CommonOptions {
  ink?: "normal" | "flooded" | "lean" | "dry";
  paper?: "writing" | "hard" | "copy";
  /** Physical size of a pixel in micrometres. Defaults to 25. */
  pixelSize?: 20 | 25 | 30 | 40;
  /** Unsigned 32-bit integer. Defaults to 7. */
  seed?: number;
  /** Return an HTML canvas by default, or straight RGBA bytes for workers. */
  output?: InkOutput;
  /** Checked before and between inference passes. */
  signal?: AbortSignal;
  /** Completed channel tiles and total channel tiles. Includes empty tiles. */
  onProgress?: (completed: number, total: number) => void;
}

export interface InkRenderOptions extends CommonOptions {
  mask?: "alpha" | "luminance";
  background?: "transparent" | "paper";
  /** Optional hand-drawn hatching on top of the neural impression. */
  strokes?: "none" | "hatch";
  /** Opacity of the added hatching, from 0 to 1. Defaults to 0.75. */
  strokeOpacity?: number;
}

export interface ColorInkOptions extends CommonOptions {
  /** Share of predicted ink in the final tone, from 0 to 1. Defaults to 0.5. */
  inkMix?: number;
}

export type RGBInkLayers<T = Canvas> = Record<"composite" | "red" | "green" | "blue", T>;
export type CMYInkLayers<T = Canvas> = Record<"composite" | "cyan" | "magenta" | "yellow", T>;
export type CMYKInkLayers<T = Canvas> = CMYInkLayers<T> & Record<"black" | "cmy", T>;

interface Render<Options, Canvases, Bytes> {
  (source: InkSource, options: Options & { output: "pixels" }): Promise<Bytes>;
  (source: InkSource, options?: Options & { output?: "canvas" }): Promise<Canvases>;
  (source: InkSource, options: Options): Promise<Canvases | Bytes>;
}

export interface InkFilter {
  readonly hand: InkHand;
  readonly model: InkModel;
  readonly render: Render<InkRenderOptions, Canvas, InkPixels>;
  readonly renderCMYK: Render<ColorInkOptions, CMYKInkLayers, CMYKInkLayers<InkPixels>>;
  readonly renderCMY: Render<ColorInkOptions, CMYInkLayers, CMYInkLayers<InkPixels>>;
  readonly renderRGB: Render<ColorInkOptions, RGBInkLayers, RGBInkLayers<InkPixels>>;
  /** Finish queued work and release the inference session. May be called twice. */
  dispose(): Promise<void>;
}

export function createInkFilter(options?: InkFilterOptions): Promise<InkFilter>;
