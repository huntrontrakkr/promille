[![Promille, handwriting with a blood alcohol axis](docs/assets/cover.png)](https://huntrontrakkr.github.io/promille/)

# Promille

Seven handwriting styles by Wade Hunter. A single variable axis, `BLAC`, moves the pen from a steady hand to an almost illegible scrawl. The shape, pressure, spacing and rhythm change together. Try a line at 0, 0.08 and 0.30.

**[Try the fonts](https://huntrontrakkr.github.io/promille/)** · **[Download the full collection](https://github.com/huntrontrakkr/promille/releases/download/v1.000/Promille-1.000.zip)** · [All release files](https://github.com/huntrontrakkr/promille/releases/tag/v1.000)

## The collection

| Writing style | The pen on the page |
| --- | --- |
| Promille Executive | Printed capitals and fast, joined lowercase in fountain pen |
| Promille Spencerian | Hairlines and heavy downstrokes from a flexible pointed pen |
| Promille Italic | A formal Italian hand with a broad-edged pen |
| Promille Italic Corsiva | A faster, more slanted italic with looped ascenders |
| Promille Textura Book | Upright, close-set gothic strokes |
| Promille Textura Colophon | A larger, heavier gothic hand for a closing line |
| Promille Arris | The strokes of Arris Italic Thin, written separately with a broad nib |

Three companion families add **Textura Initials** in color and monochrome, **Flourishes** with 22 ornaments and **Ink** with 106 marks and their mirror images in two editions. [Open the printable key map](https://huntrontrakkr.github.io/promille/keys.html).

## Getting started

- For a desktop app, [download the 12 TrueType fonts](https://github.com/huntrontrakkr/promille/releases/download/v1.000/Promille-Desktop-1.000.zip), extract the archive and install the styles you need.
- For a website, [download the 12 WOFF2 fonts](https://github.com/huntrontrakkr/promille/releases/download/v1.000/Promille-Web-1.000.zip) and keep `fonts.css` beside its `fonts` folder. Load the stylesheet and apply a family.

```css
.note {
  font-family: "Promille Executive", cursive;
  font-variation-settings: "BLAC" 0.08;
  font-kerning: normal;
  line-height: 1.6;
}
```

The [font guide](Guide.md) covers the desktop axes, named settings and browser support. The [companion guide](Companions.md) lists keys, alternate forms, color palettes and ready-to-type borders.

This repository contains the [desktop fonts](fonts), [web fonts](docs/fonts) and [specimen site](docs). To preview the site locally from the repository root, run `python -m http.server 8000 --bind 127.0.0.1 --directory docs` and open `http://127.0.0.1:8000/`. It needs no build step.

## License and credits

The fonts are free for personal and commercial use under the [SIL Open Font License 1.1](OFL.txt). No font names are reserved. Promille Arris derives from [Arris](https://github.com/huntrontrakkr/arris-type). See [the credits](AUTHORS.txt) for details.

[Report a problem](https://github.com/huntrontrakkr/promille/issues) with the font name, example text, axis settings, and the app or browser where you saw it.
