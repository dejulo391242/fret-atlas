# Fret Atlas

A browser-based guitar chord explorer for **DADFAC** (D2–A2–D3–F3–A3–C4) and **standard** (E2–A2–D3–G3–B3–E4), ordered from thickest to thinnest string.

## Use it

Open `index.html` in a modern browser. No installation, account, microphone, backend, external scripts, fonts, or API keys are needed.

- **Chord library:** all 12 chromatic roots, 29 chord types, and up to eight alternative shapes per chord and tuning. Choose sharps or flats for simplified pitch naming.
- **Name this shape:** enter mute/open/fret 1–24 for each string. See the sounding notes, exact chord interpretations, inversions, and clearly labeled omitted-tone interpretations.
- **Matching scales:** 18 scale families in 12 roots. Every returned scale contains every played pitch class. Choose a scale to see it on the fretboard.
- **Tuning switch:** the library regenerates shapes for the chosen chord; the finder preserves your finger positions and recalculates their sound.
- **Play shape:** synthesized pitch preview, activated only by clicking the button.
- **Copy link:** on a hosted page, includes the tuning and fingering in the URL fragment. Preferences are stored only in the browser's local storage.

## Musical boundaries

This is a finite chord dictionary, not a claim that every sound has one definitive name. Octave doublings collapse to pitch classes. Exact interpretations come first; bass-root interpretations rank first within each match type. A 6th chord and a minor 7th chord can share the same notes, as can inversions of augmented or diminished chords.

The generator searches open strings plus four-fret windows starting at frets 1–12 (up to fret 15). It requires every chord tone except a permitted fifth omission for extensions; dominant 13 may also omit the ninth or eleventh. It uses a conservative finger-count/barre heuristic and favors compact shapes, root basses, and fewer internal muted strings. Ergonomic comfort is not guaranteed. Every omitted pitch is disclosed. Diagrams show fret numbers, not finger numbers, and do not prescribe barre technique.

Scale suggestions are set containment, not key detection or a promise that every scale tone will suit a musical phrase. Modes can share the same notes. Sharps/flats are enharmonic pitch labels rather than rigorous chord/scale degree spellings. No capo is assumed. Standard tuning octaves are assumed for playback and bass detection.

## Develop and test

Node 20+ is recommended. There are no package dependencies.

```sh
npm test
npm run build
```

Edit `index.template.html`, `theory.js`, or `app.js`, then build. The resulting `index.html` embeds all styles and scripts and is ready for static hosting. Commit the built file too. For local HTTP preview, `npm run dev` serves the page on http://127.0.0.1:3000 using Node.

The tests cover known chord shapes, alternate interpretations, inverted bass pitches, retuning, unsupported inputs, all included chord templates, every displayed generated voicing across both tunings, and scale containment.

## GitHub Pages

In the repository's **Settings → Pages**, choose **Deploy from a branch**, then **main** and **/ (root)**. Save. The site uses the built `index.html` at the repository root. The empty `.nojekyll` file disables Jekyll processing. No workflow secrets or build service are needed.

Official guide: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Privacy

No analytics or network requests are made by the app. GitHub Pages has its own hosting policies. A shared URL contains the tuning and finger positions, not your name or account information.
