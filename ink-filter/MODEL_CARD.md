# Promille Ink models 1.0.0

## Purpose and provenance

The two networks predict a dry ink impression from the coverage of a drawing. The Promille project trained them on simulated pen movement, nib contact and ink spreading and drying on paper. Paired examples contain the swept footprint of the pen and a darkness map calculated from the paper's simulated reflectance. The generators were trained with noise, losses at several scales and two patch discriminators, one at full resolution and one at half resolution. At inference time the filter runs only the selected generator.

The Original model handles broad, pointed and fountain pens. The Textura model specializes in broad-pen lettering and is used for both Textura choices. No personal documents, fonts, source photos, training sets or discriminators are included. The [MIT license](LICENSE) covers the project-authored code and the quantized ONNX graphs and their weights. Dependencies such as ONNX Runtime, NumPy, SciPy and Pillow are installed separately and retain their respective licenses.

## Representation

Each model is a U-Net with three downsampling stages, channel widths of 16, 32, 64 and 96, skip connections and a settings network that scales and shifts feature channels. The graph uses ONNX opset 17 and has 22 convolutions and 9 dense layers.

Every learned convolution kernel, dense weight matrix and bias vector is stored as signed INT8. Each graph has 374,913 such values. The kernels and matrices use a scale per output channel, and each entire bias vector shares a scale. Quantization uses symmetric rounding into [−127, 127] with zero point 0. A small search around the maximum absolute value divided by 127 selects the scale with the lowest squared error. Both models occupy 399,283 bytes each.

`DequantizeLinear` restores the values to floating point for inference. The graph stores floating-point scale metadata and fixed arithmetic and resize constants. Activations and input/output tensors are float32. The package makes no claim of integer-only execution. The [manifest](models/manifest.json) identifies both graphs. `promille-ink --verify` checks them against those hashes. The optional [graph test](tests/test_weights.py) inspects the actual initializers and ONNX operator inputs.

## Inference contract

Both graphs accept one image at a time. `H` and `W` must be multiples of eight. Dimensions are ordered batch, channel, height, width.

| Tensor | Shape | Meaning |
| --- | --- | --- |
| `fields` | `[1, 3, H, W]` | Coverage in [0, 1], interior depth, exterior proximity |
| `noise` | `[1, 4, H, W]` | Four independent standard normal noise fields |
| `settings` | `[1, 13]` | One-hot pen, ink and paper settings followed by three log ratios |
| `dark` | `[1, 1, H, W]` | Predicted darkness in [0, 1] |

For a coverage above 0.5 the pixel is inside. If `s` is micrometers per pixel, depth is `min(4, distance_to_outside × s / 100)` and proximity is `exp(−distance_to_inside × s / 100)`. Distances are Euclidean, measured between pixel centers, with infinity for an absent target.

The settings concatenate `[broad, pointed, fountain]`, `[normal, flooded, lean, dry]`, `[writing, hard, copy]` and `[log(solids / 0.08), log(seconds / 3), log(s / 25)]`. The library holds the solids fraction at 0.08 and drying time at three seconds. It anchors the seeded noise to absolute pixel coordinates, keeping identical grain across plates and overlapping tiles. The wrapper computes a 256-pixel core at a time with up to 96 pixels of context on each side. Padding on the right and bottom is clear.

## Color

A photograph is separated into planes before inference. Each plane gets its own footprint and prediction. The same grain and pen settings are used for all planes. Color is a creative use of the learned response for drawings. It does not model the spectral behavior of process inks or apply an ICC profile.

For CMYK, let `p = max(R, G, B)` in display RGB scaled to [0, 1]. Then `K = 1 − p`. When `p > 0`, `(C, M, Y) = 1 − (R, G, B) / p`. At pure black all three chromatic inks are zero. For direct CMY the amounts are `1 − (R, G, B)`. Zero source amounts stay clear on subtractive plates. The mix control blends each original amount toward the network prediction. A plate transmits one minus its blended amount.

The composite can be reconstructed from the exported straight-alpha plates. For each byte channel of the CMY group, the overprint is `floor((channel × blackTransmission + 127) / 255)`. Keep the original alpha once. Ordinary layer stacking may apply the alpha several times and give a different result.

## Checks and limitations

In a reference CPU comparison, seven Promille lettering masks were evaluated with normal ink on hard paper, dry ink on copy paper, and flooded ink on writing paper. Both versions received identical fields, settings and seeded noise. Across the 21 comparisons, the mean of per-image mean absolute differences from the original generators was 0.00049 darkness units on a 0–1 scale. The largest per-image mean was 0.00143. Individual pixels can differ more, especially at edges. The largest absolute pixel difference on these masks was 0.113. For the quantized models, tiled prediction and single-image prediction differed by at most 0.00000021 on this set.

The tests shipped here use procedural inputs and do not need the private training system. Small rounding differences are expected between execution providers. In a 73 × 55 RGBA test of both networks, the Python and WebAssembly versions agreed within one 8-bit step across single-ink and color outputs.

Ink placement is an estimate. A flat mask does not preserve stroke order, pauses, pressure, nib history or the actual fibers in a sheet. Fine hairlines, very large fills, photographs and pitches outside the training scale need visual review. The optional hatch is a separate, deterministic drawing pass over the neural impression.
