# A guide to Promille 1.000

Write **Happy New Year!** in Promille Executive at 72 pt. In an app with variable font controls, find **Blood alcohol** (`BLAC`) and move it from 0 to 0.10. Compare the two p’s. Now take it up to 0.30 and watch what happens to the baseline.

The axis changes how the simulated hand steers the pen. It affects the strokes, their pressure, their spacing and the joins. The values are design settings. They do not measure or predict impairment.

[Live tester](https://huntrontrakkr.github.io/promille/) · [Printable key map](https://huntrontrakkr.github.io/promille/keys.html) · [Companion guide](Companions.md)

## Desktop

Extract the ZIP before installing. The 12 files that end in `.ttf` are the desktop editions. On Windows, select the files and use **Install**. On macOS, open the files in Font Book and choose **Install**. On Linux, use your font manager or copy the files into `~/.local/share/fonts/`. Reopen your design app if the fonts do not appear immediately.

Choose **Promille Italic** for the formal hand. Some apps group **Corsiva** under the same family, while others list **Promille Italic Corsiva** separately. The initial position of the axis may appear as Regular, Corsiva or Sober. Older Windows menus abbreviate some names.

All seven writing styles share 332 characters, including Latin Extended-A, combining marks, figures, the euro, the pound and the per mille sign (‰). Use the character grid in the tester to check an individual letter. Contextual alternates and kerning help the strokes meet. Keep both enabled and begin with zero tracking.

### Finding a setting

| Style | Named positions on the BLAC axis |
| --- | --- |
| Executive | 0 Sober, 0.03 One Martini, 0.06 Two Martini, 0.10 Three Martini, 0.20 Drunk, 0.30 Wasted, 0.50 Absolute Mess |
| Spencerian | 0 Sober, 0.06 The Peak, 0.11 Ornamental, 0.1335 Comic Spike, 0.20 Drunk, 0.30 Wasted, 0.50 Absolute Mess |
| Other writing styles, both Initials and Flourishes | 0 Sober, 0.05 Tipsy, 0.08 Legal Limit, 0.15 Drunk, 0.25 Wasted, 0.40 Gone, 0.50 Absolute Mess |

The preset titles are playful names. For an invitation, start near zero. For a less steady signature, try 0.08 to 0.15. The upper end is deliberately hard to read. Allow extra room around the letters, especially in Spencerian, and check line breaks after changing the axis.

### Extra controls in desktop files

Numbers in parentheses are the defaults. These controls need an app that exposes custom variation axes.

| Font | Controls |
| --- | --- |
| Spencerian | `TILT` tilt 0–45 (38) |
| Italic and Italic Corsiva | `FLOR` flourish 0–1 (0), `NIBW` nib width 0.4–1.2 (0.8), `PANG` pen angle 20–70 (45) |
| Textura Book and Textura Colophon | `FLOR` flourish 0–1 (0), `CURS` charter hand 0–1 (0), `NIBW` nib width 1.05–2 (1.2 in Book, 1.05 in Colophon) |
| Arris | `NIBW` nib width 0.4–1.2 (0.8), `PANG` pen angle 20–70 (45) |
| Flourishes | `NIBW` nib width 0.4–1.2 (0.8), `opsz` optical size 9–96 (14) |

Executive and both Initials use `BLAC` alone. Promille Ink and Promille Ink Color are static. See [Companions.md](Companions.md) for the keys and features that select their marks.

## Web

Keep `fonts.css` and the adjacent `fonts` folder together. Load the stylesheet in your page. The browser requests the WOFF2 files for the families you actually use. For a smaller deployment, keep only the rules and font files you need and include `OFL.txt`.

```html
<link rel="stylesheet" href="fonts.css">
<p class="toast">To old friends and new beginnings.</p>
```

```css
.toast {
  font-family: "Promille Spencerian", cursive;
  font-weight: 400;
  font-style: normal;
  font-kerning: normal;
  font-variation-settings: "BLAC" 0.06;
  font-size: clamp(2.5rem, 7vw, 6rem);
  line-height: 2.1;
  padding-inline: 0.5em;
}
```

All 10 variable web editions retain `BLAC` from 0 to 0.5 and hold other axes at their defaults. Write the tag in uppercase and use a number without a percent sign. For example, 0.08 on the slider corresponds to `"BLAC" 0.08`. The Italic and Corsiva styles use their own CSS family names with `font-style: normal`.

### Rendering notes

- Start with line spacing of 1.5 to 1.7 for most styles and about 2.1 for Spencerian. Leave overflow visible for swashes. Older Windows apps may use generous line spacing to avoid clipping.
- A few engines ignore kerning across spaces. When a large capital A or Æ follows a swash, check the space between words. For display work, adjust that space by hand if necessary.
- Some renderers show a single ink color or the default palette. Use Promille Initials Mono or Promille Ink for predictable single-color output.
- Some WebKit builds position accents incorrectly. For a page using Executive, the following optional helper detects the problem after the face loads. Apply `writing` only to Promille text. The fallback uses precomposed letters and can change the joins next to accents.

```html
<script src="marks.js"></script>
<script>
  document.fonts.load('60px "Promille Executive"').then(function () {
    if (promilleNeedsComposites('Promille Executive')) {
      document.documentElement.classList.add('composite-marks');
    }
  });
</script>
<style>
  .composite-marks .writing { font-feature-settings: "ccmp" 0; }
</style>
```

## Sharing the fonts

The [SIL Open Font License 1.1](OFL.txt) allows personal and commercial use, embedding, modification and redistribution under its terms. Keep the copyright notices and license with redistributed fonts. Derivative fonts stay under the OFL. The fonts cannot be sold by themselves. Your invitations, publications and other documents can use your own license.

[Releases](https://github.com/huntrontrakkr/promille/releases) · [Report an issue](https://github.com/huntrontrakkr/promille/issues)
