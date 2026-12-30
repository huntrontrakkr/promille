# Promille companions

**Version 1.002**

Begin a paragraph with a painted capital, end it with a pen flourish, or let a drop of ink land on a word. Select just the character you want to decorate and change its font.

| To try | Select this font | Type |
| --- | --- | --- |
| A red capital with blue penwork | Promille Textura Initials | `D` |
| The same initial in your text color | Promille Initials Mono | `D` |
| A knotted divider | Promille Flourishes | `2` |
| A splash in your text color | Promille Ink | `s` |
| A translucent splash | Promille Ink Color | `s` |

Both Initials fonts and Flourishes share the **Blood alcohol (‰)** axis (`BLAC`) with the writing fonts. It runs from 0 to 5‰ and starts at 0. For designs made with 1.001, multiply saved `BLAC` values by ten. See the [migration guide](Guide.md#moving-from-1001-to-1002). The Ink fonts contain individual marks at a fixed shape. Use size, rotation, or a different mark to vary them.

## Textura Initials

Set the first letter of a paragraph as a separate text run. Both cases of A–Z give the same capitals. Leave room in the margin for the decorated bar beside the letter, called the *riser*.

| OpenType setting | Result |
| --- | --- |
| Default | Decorated capital with its first riser |
| `ss01` | Letter alone, sized for a single line of verse |
| `ss02`, `ss03`, `ss04` | Second, third, or fourth riser |
| `ss05` | Short riser with ends that join the border tiles |

Choose one set at a time. In an app with numbered stylistic alternates, `salt` values 1–4 give the same forms as `ss02`–`ss05`. The color font’s first palette gives red letters with blue penwork. Its second palette reverses the colors. Both color fonts in this collection include single-color outlines for apps without color support.

For a longer border, type these characters **one per line** in either Initials font, starting with `^` and finishing with `_`.

```text
^46*0%8<3_
```

Set the line spacing to **35.56% of the Initials size**. For example, use a 90 pt font with 32 pt leading. Keep the column aligned with the origin of the initial. In CSS, use `line-height: 0.35556` with `white-space: pre` and a line break after each tile.

| Keys | Motifs |
| --- | --- |
| `1` `2` `3` | Bars |
| `4` `5` `6` `7` | Buds and curls |
| `8` `9` `0` | Pearls and a medallion |
| `<` `>` `*` `+` | Branches and cradles |
| `=` `#` `%` `&` | Feathers and joins |
| `^` `'` | Tops |
| `_` `,` | Feet |

## Flourishes

Use a single key for a stand-alone ornament. Keep lowercase and uppercase distinct. Large ornaments extend above and below a normal line of text.

| Keys | Ornament |
| --- | --- |
| `1` `2` `3` | Short, medium, and long knotted dividers |
| `4` `5` `6` | The same three sizes drawn with the paper turned |
| `k` `K` | Small and large knots |
| `f` `p` | End-of-chapter knot and paragraph tailpiece |
| `l` `L` | Short and long line endings, typed after a word |
| `o` `O` | Wide and tall cartouches, with room inside for a short title |

**Build a frame** by typing these three lines in Flourishes. Each `s` leaves one empty square.

```text
qwwwe
asssd
zxxxc
```

Set line spacing to **130%** of the font size, with zero letter spacing and no paragraph gaps. To widen the frame, add a `w` on top, an `s` in the middle and an `x` below. To make it taller, repeat the middle row.

The desktop font also has nib width (`NIBW`, 0.4–1.2) and optical size (`opsz`, 9–96 pt). The web font keeps a medium nib.

## Ink

Each mark is **zero-width**. Place it inside a word to leave the following letters where they are. Several marks typed together overlap. For a larger stain, put a mark in its own text layer and scale that layer. Uppercase mirrors the stain left to right.

| Key | Mark | Choices | Variant feature | First code point |
| --- | --- | ---: | --- | --- |
| `b` | Dried blot | 16 | `cv01` | U+E000 |
| `p` | Dried pool | 8 | `cv02` | U+E020 |
| `d` | Drop | 8 | `cv03` | U+E040 |
| `s` | Splash | 16 | `cv04` | U+E060 |
| `c` | Pointed pen spray | 6 | `cv05` | U+E080 |
| `e` | Broad pen spray | 5 | `cv06` | U+E0A0 |
| `x` | Spatter | 6 | `cv07` | U+E0C0 |
| `f` | Fountain pen flick | 5 | `cv08` | U+E0E0 |
| `w` | Bleed | 7 | `cv09` | U+E100 |
| `r` | Dry pen scrape | 8 | `cv10` | U+E120 |
| `m` | Smear | 7 | `cv11` | U+E140 |
| `z` | Drizzle | 4 | `cv12` | U+E160 |
| `l` | Sling | 10 | `cv13` | U+E180 |

The key alone gives the first mark. For the **third splash**, type `s` and enable `ss03`, or choose alternate 2 with `salt` or `cv04`. The `cv04` setting affects only splashes. For direct access in a glyph panel, the marks run in order from the first code point in the table. Mirror images start 16 code points later. For example, the third splash is U+E062 and its mirror is U+E072.

Promille Ink Color has five palettes, numbered 0–4 in CSS. They are black, iron gall, blue-black, red, and faded iron gall. A light background shows the translucent layers best. After loading the web fonts with their family names, use a named palette where supported.

```css
@font-palette-values --red-ink {
  font-family: "Promille Ink Color";
  base-palette: 3;
}
.splash {
  font-family: "Promille Ink Color";
  font-palette: --red-ink;
  font-feature-settings: "ss03" 1;
}
```

```html
Written<span class="splash" aria-hidden="true">s</span> by hand
```

For purely decorative elements on a web page, hide the symbol keys from screen readers with `aria-hidden="true"`. Keep the actual first letter of a paragraph available to readers.
