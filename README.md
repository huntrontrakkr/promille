[![Promille, handwriting with a blood alcohol axis](docs/assets/cover.png)](https://huntrontrakkr.github.io/promille/)

# Promille

Seven handwriting styles. A single variable axis, `BLAC`, moves the pen from a steady hand to an almost illegible scrawl. The shape, pressure, spacing and rhythm change together. Try a line at 0, 0.08 and 0.30.

**[Try the fonts](https://huntrontrakkr.github.io/promille/)** · **[Download the full collection](https://github.com/huntrontrakkr/promille/releases/download/v1.000/Promille-1.000.zip)** · [All release files](https://github.com/huntrontrakkr/promille/releases/tag/v1.000)

## A night in ink

The signature and the [opening toast](https://huntrontrakkr.github.io/promille/#specimens) can both be replayed. Swipe through the seven pieces of stationery, choose a thumbnail or use the arrow keys to turn a sheet. Change the hand with the slider, drop ink on the paper and save a PNG. A splash can spill over the edge. The PNG includes the ink that lands on the sheet.

In [the letter](https://huntrontrakkr.github.io/promille/#letter), [the reply](https://huntrontrakkr.github.io/promille/#reply) and [the parable](https://huntrontrakkr.github.io/promille/#parable), each word goes a little further along the axis. The first is at 0.00% and the last at 0.50%, wherever the dial is set. Tap a word for its reading and setting, or open the transcript. The two letters use Executive and Italic Corsiva.

In *The book of the hat*, Textura Initials opens each verse in red or blue. Textura Book supplies the heading, the body and even the ornaments at the ends of the lines. Look closely at the blue dash and the red tilde. The last five words are set in Textura Colophon with two more painted initials.

[The chronicle](https://huntrontrakkr.github.io/promille/?print=chronicle#rack) pairs a painted N with seven border tiles. Enlarge the page to see the penwork. In [Textura Initials](https://huntrontrakkr.github.io/promille/#ornaments), choose a letter, change the border and copy its keys, one per line.

In the [ink studio](https://huntrontrakkr.github.io/promille/#studio), try a dry nib on copy paper, then flood it and replay the ink soaking in. Each of the seven words has a plain outline and twelve proofs made with the original ink filter. Your own text uses textures sampled from those proofs. All editing and PNG export happen in the browser.

The [type tester](https://huntrontrakkr.github.io/promille/#tester) compares all seven hands on the same words. Try the invitation, supper and morning-after samples for different lines in each hand.

The [glyph viewer](https://huntrontrakkr.github.io/promille/#characters) shows all 332 shared characters on their own and in context. Switch on Points and move over a stroke to see the TrueType control points. The same viewer holds the initials, [flourishes](https://huntrontrakkr.github.io/promille/#flourishes) and [inkblots](https://huntrontrakkr.github.io/promille/#inkblots).

[How Promille was made](https://huntrontrakkr.github.io/promille/#methods) follows a stroke from its hand tracing through the simulation of the writing hand to the drying ink.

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

The specimen site also uses two small subsets of Evenlode Reading 1.256. The [Evenlode font license](docs/assets/evenlode/OFL.txt) accompanies those website files. The Promille downloads contain only the Promille collection.

[Report a problem](https://github.com/huntrontrakkr/promille/issues) with the font name, example text, axis settings, and the app or browser where you saw it.
