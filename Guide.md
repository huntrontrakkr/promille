# A guide to Promille 1.004

Write **Happy New Year!** in Promille Executive at 72 pt. In an app with variable font controls, find **Blood alcohol (‰)** (`BLAC`). Start at 0, the sober default, and move to 1‰. Compare the two p’s. Now take it up to 3‰ and watch what happens to the baseline.

The axis changes how the simulated hand steers the pen. It affects the strokes, their pressure, their spacing and the joins. The values are design settings. They do not measure or predict impairment.

[Live tester](https://promille.ink/) · [Printable key map](https://promille.ink/keys.html) · [Companion guide](Companions.md)

## Promille Sober

[Compare Sober with the original at 0‰](https://promille.ink/sober/). Sober uses fixed, refitted curves and has no blood alcohol axis. The [compact ZIP](https://github.com/huntrontrakkr/promille/releases/download/v1.004/Promille-Sober.zip) includes all eight hands, both sets of initials, Flourishes and the two shared Ink fonts. For example, choose **Promille Sober Court** and turn on stylistic set 3 for word endings.

For a website, keep `Web/fonts.css` beside `Web/fonts/`. Set `font-family: "Promille Sober Court", serif`. For the alternate pen controls, get [both editions](https://github.com/huntrontrakkr/promille/releases/download/v1.004/Promille-with-Sober.zip) and choose a Sober family ending in **VF**. Open `Web/try.html` to test the cuts offline.

The [UFO 3 sources](https://github.com/huntrontrakkr/promille/releases/download/v1.004/Promille-Sober-UFO.zip) contain the fixed drawings, kerning, anchors, feature rules and a build script. Keep the quadratic curves in your editor to preserve the compact outlines.

## Changes in 1.004

Textura Book and Textura Colophon now have three controls. Blood alcohol (`BLAC`), flourish (`FLOR`) and nib width (`NIBW`) work as before. The Charter hand setting (`CURS`) could break the tops of letters such as **b** and **h**, so it has been removed. If you used it above zero and need to reproduce a design, keep the [1.003 fonts](https://github.com/huntrontrakkr/promille/releases/tag/v1.003).

## Changes in 1.003

Keep the same axis settings when updating from 1.002. The eight hands have revised strokes at tight turns and crossings. Try the **W** in Spencerian near the end of the dial. The returning stroke now lays ink across the downstroke where a white wedge could open. Pen lifts and the openings inside letters remain.

Spencerian has larger question and exclamation marks, including **¿** and **¡**. Their four contextual forms retain the pen movement of the originals. Older lines with these marks may reflow.

The two Textura Initials fonts keep short verticals closer to the ruling. Try **N** with the fifth stylistic set enabled. To compare Court’s word endings, set *deed, folio* with `ss03` off and on.

The desktop fonts include the full pen controls. For web pages that only need the alcohol axis, load just the WOFF2 files used on the page.

## Updating from 1.001

Since 1.002 the `BLAC` scale has run from **0 to 5‰**. The sign ‰ means *per mille*, or parts per thousand. For a design saved with 1.001, **multiply each saved `BLAC` value by ten**. Change `0.06` to `0.6` and `0.1335` to `1.335`. The old endpoint `0.5` becomes `5`. Zero remains sober.

Update the font files and numeric settings together, including values in stylesheets and animation keyframes. Leave all other axes alone. The named positions keep their names. In CSS, enter just the number, as in `font-variation-settings: "BLAC" 0.6;`.

## Desktop

Extract the ZIP before installing. The 13 files that end in `.ttf` are the desktop editions. On Windows, select the files and use **Install**. On macOS, open the files in Font Book and choose **Install**. On Linux, use your font manager or copy the files into `~/.local/share/fonts/`. Reopen your design app if the fonts do not appear immediately.

Choose **Promille Italic** for the formal hand. Some apps group **Corsiva** under the same family, while others list **Promille Italic Corsiva** separately. The initial position of the axis may appear as Regular, Corsiva or Sober. Older Windows menus abbreviate some names.

All eight writing styles share 335 characters, including Latin Extended-A, combining marks, figures, the euro, the pound and the per mille sign (‰). Use the character grid in the tester to check an individual letter. Contextual alternates and kerning help the strokes meet. Keep both enabled and begin with zero tracking.

To see how the two Italic styles connect, set `BLAC` to 0.6 and type *minimum*. Watch the fine stroke rise from the foot of the first **m**. In Corsiva’s *writing*, the **w** and **r** join near the top. Both kinds of joins were lightened in 1.001.

### Punctuation and historical forms

Try `Pax ⁊ lux` and `a⸗men`. All eight hands include the Tironian et (⁊, “and”), the double oblique hyphen (⸗) and dotless j (ȷ). The two signs were adapted to the pen and rhythm of each hand. Type **ĵ** directly or combine **j** with a circumflex. In either case the accent takes the place of the dot.

In **Textura Book** and **Textura Colophon**, typing `&` and `-` gives the historical forms by default. Turn on Stylistic Set 3 (`ss03`) for a conventional ampersand and single hyphen. In **Italic** and **Italic Corsiva**, the same switch changes a double hyphen to a single one. Explicit ⁊ and ⸗ stay as written in every hand.

The Textura hands draw on a [lectionary copied in Mons in 1269](https://searcharchives.bl.uk/catalog/032-001983538). A rising pause mark, the *punctus elevatus*, is used for the comma, colon and semicolon. Modern punctuation and symbols complete the set for present-day writing.

### Promille Court

Try *Café, Noël, Őrség*. Court’s accents change shape along with the letters, including marks entered separately. Leave mark positioning and mark-to-mark positioning enabled for combinations.

Set *Regis, deed, folio* in [Court](https://promille.ink/#court) at 0.8‰. With discretionary ligatures (`dlig`) enabled, a line travels from the **R** through the eye of the **e** to the **g**. Turn on word endings (`ss03`). The last **d** in *deed* loops forward from its ascender. The final **o** in *folio* keeps its lower corner and sends a fine stroke up through the top.

The narrow wedges of white in *noon* were studied in English court records from 1429 and 1502. The full series of flourished endings is a contemporary extension. Court has 423 characters, including all 335 shared across the family. It has 57 punctuation marks and uses modern forms by default.

| Control | Effect in Court |
| --- | --- |
| `liga` | 8 standard ligatures · Th Fl ff fi fl ffi ffl ft |
| `dlig` | 20 discretionary ligatures · Reg Re Aeg Ae Pr Qu Et &c ſt st ct ch th ll tt oo ee eg er et |
| `ss01` | Clerk forms |
| `ss02` | Register capitals |
| `ss03` | Flourishes on all 26 lowercase letters at word endings, including accented forms |
| `ss04` | Book forms |
| `ss05` | Scribal punctuation. The ampersand becomes ⁊. For a double oblique hyphen, use ⸗ or select `cv45` for the hyphen. |
| `hist` | Contextual long s and round r. Try *sessions* and *order*. |
| `cv01`–`cv70` | Individual character choices. See **More Court forms** in the tester to compare each with its default. |

The 28 ligatures are case sensitive. Longer joins take precedence. Leave standard ligatures, kerning and contextual alternates enabled. The tester starts Court with both joins and word endings on. Choose **Font defaults** to return to ordinary text. To select the looped **d** or rising **o** on its own, choose `cv50` or `cv60`.

```css
.decree {
  font-family: "Promille Court", cursive;
  font-feature-settings: "dlig" 1, "ss03" 1;
  font-variation-settings: "BLAC" 0.8;
  line-height: 1.8;
}
```

### Finding a setting

| Style | Named positions on the BLAC axis (‰) |
| --- | --- |
| Executive | 0 Sober, 0.3 One Martini, 0.6 Two Martini, 1 Three Martini, 2 Drunk, 3 Wasted, 5 Absolute Mess |
| Spencerian | 0 Sober, 0.6 The Peak, 1.1 Ornamental, 1.335 Comic Spike, 2 Drunk, 3 Wasted, 5 Absolute Mess |
| Other writing styles, both Initials and Flourishes | 0 Sober, 0.5 Tipsy, 0.8 Legal Limit, 1.5 Drunk, 2.5 Wasted, 4 Gone, 5 Absolute Mess |

The preset titles are playful names. For an invitation, start near zero. For a less steady signature, try 0.8 to 1.5‰. The upper end is deliberately hard to read. Allow extra room around the letters, especially in Spencerian, and check line breaks after changing the axis.

### Extra controls in desktop files

Numbers in parentheses are the defaults. These controls need an app that exposes custom variation axes.

| Font | Controls |
| --- | --- |
| Spencerian | `TILT` tilt 0–45 (38) |
| Italic and Italic Corsiva | `FLOR` flourish 0–1 (0), `NIBW` nib width 0.4–1.2 (0.8), `PANG` pen angle 20–70 (45) |
| Textura Book and Textura Colophon | `FLOR` flourish 0–1 (0), `NIBW` nib width 1.05–2 (1.2 in Book, 1.05 in Colophon) |
| Arris | `NIBW` nib width 0.4–1.2 (0.8), `PANG` pen angle 20–70 (45) |
| Court | `SPLY` splay 0–100 (58). Try *minimum* at each end to see how the small strokes change in reach and slope. |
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
  font-variation-settings: "BLAC" 0.6;
  font-size: clamp(2.5rem, 7vw, 6rem);
  line-height: 2.1;
  padding-inline: 0.5em;
}
```

All 11 variable web editions retain `BLAC` from 0 to 5‰ and hold other axes at their defaults. Use the uppercase tag and a bare number in CSS. For example, 0.8‰ on the slider corresponds to `"BLAC" 0.8`. The Italic and Corsiva styles use their own CSS family names with `font-style: normal`.

### Rendering notes

- Start with line spacing of 1.5 to 1.7 for most styles and about 2.1 for Spencerian. Leave overflow visible for swashes. Older Windows apps may use generous line spacing to avoid clipping.
- A few engines ignore kerning across spaces. When a large capital A or Æ follows a swash, check the space between words. For display work, adjust that space by hand if necessary.
- Some renderers show a single ink color or the default palette. Use Promille Initials Mono or Promille Ink for predictable single-color output.
- If the accent helper is needed for Court, keep all active features in the same declaration, for example `font-feature-settings: "ccmp" 0, "dlig" 1, "ss03" 1`.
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
