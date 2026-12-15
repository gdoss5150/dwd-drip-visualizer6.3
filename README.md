# DWD Drip Visualizer

Build a connected set of image prompts for a record cover, a promo portrait and a wide shot. Choose the character and car once, then direct the session on your phone.

**[Open the single-file app source](./Drip-Visualizer.html)** · [Contribute](CONTRIBUTING.md) · [How the engine works](docs/ENGINE.md) · [Changes](CHANGELOG.md)

![Drip Visualizer showing the illustrated mode picker and a prompt for a Southern backroad](docs/studio.jpg)

## Try it in a minute

1. Save **Drip-Visualizer.html** from this repo and open it with a modern browser. If GitHub displays source, use **Download raw file**. No install, key or server is needed.
2. Pick **Cinematic** and **Southern Chrome**. Under **Scene**, choose **1996 Chevrolet Impala SS**. Use **Character** to set the look and enable character lock.
3. Tap **Generate**. Choose **3-shot set** and copy the establishing shot, three-quarter shot or close portrait into your image tool. **Clean text** generates a single flowing prompt. **15 slots** keeps every choice labeled.
4. Under **Character**, tap **Save current** to name a character. **Load & lock** restores four traits in a different scene and clears the old reference direction. The studio stores up to 24 profiles in the current browser.
5. Bookmark a take to reopen it later. Use the download icon beside Prompt to save a text copy.

The four illustrated covers select visual modes. The output is text. Image rendering, reference photos, pricing and model access belong to the image service you choose. Character locks and seeds preserve prompt choices. Appearance in a generated picture can still vary.

## What happens on your device

- The standalone file includes the compiler, illustrations, styles and catalogs. It makes no network requests. There are no external runtime dependencies or usage counters.
- The current draft, character profiles, lock, recent locations and up to 60 bookmarks use local browser storage when available. Browser cleanup, private tabs, opening a file at a different path or switching devices can hide or erase them. Export important prompts as text.
- Copy uses the system clipboard. Downloading the app creates a clean copy without bookmarks. Avoid putting personal details in public bug reports.

## Use the compiler in another project

Node.js 20 or newer runs the CLI, test suite and build scripts. The browser version needs no Node installation.

```sh
node scripts/drip.js --mode cinematic --substyle "Southern Chrome" --model "1996 Chevrolet Impala SS" --location 8 --seed six --clean
node scripts/drip.js --mode abstract --intensity 6 --no-car --seed studio --json
node scripts/drip.js --list
```

```js
const {compile, photoSet} = require('./src');
const take = compile({
  mode: 'abstract', substyle: 'Liquid Chrome', intensity: 6,
  model: '1996 Chevrolet Impala SS', seed: 'blue-flame'
});
console.log(take.prompt);
console.log(photoSet(take).map(shot => shot.text));
```

Use `take.clean` to pass plain text to a writing app. No host credentials or prompt history need to cross that boundary.

## Build and test

```sh
node --test tests/*.test.js
node scripts/build.js
```

Open `dist/index.html`. It should match `Drip-Visualizer.html` byte for byte. After an intentional source change, refresh the checked-in copy with `node scripts/build.js --release`. The tests exercise deterministic combinations, wardrobe and vehicle restrictions, manual overrides, abstract effects and three-shot continuity. See [verification](docs/VERIFICATION.md) for the actual scope and limitations.

## Catalog

The December 2026 v23 data carries forward into the v24 codebase. It includes 42 locations, 77 vehicles across four pools, 113 garments and 541 named techniques. The compiler can currently pin 536 in compatible scenes. Five are deliberately excluded from automatic or pinned output. The 342 Abstract additions are included in those 541. A separate 281-entry curated companion has 171 exact name matches with the active bank. It is searchable for inspiration and does not change automatic selection odds. Names and IDs do not measure the number of distinct visual concepts.

## Maintenance

Dough Pour Down Productions maintains this project. [@gdoss5150](https://github.com/gdoss5150) is the primary maintainer. Reproducible bug reports, accessibility findings, tests and catalog corrections are welcome. See [contribution guidelines](CONTRIBUTING.md).

[MIT licensed](LICENSE). Brand and model names identify objects or creative directions. They do not imply sponsorship or grant rights to logos or trademarks.
