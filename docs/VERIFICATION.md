# Release verification

## Checks run for the 24.0.1 candidate

On December 14, 2026, in a Linux build workspace with Node 24, the compiler tests covered 1,792 seeded combinations of mode, intensity, sex, treatment, vehicle, lock and target. Additional tests exercised the location grid, manual overrides, three-shot continuity, CLI and catalog invariants. Repeat these checks with `node --test tests/*.test.js`.

A full catalog sweep checked that 536 entries can be pinned in at least one compatible setup and that five deliberate exclusions stay blocked. A separate local run also checked the same vehicle across every substyle for all 77 models, covering 2,695 vehicle and style combinations.

Chrome testing included a desktop session and responsive layouts rendered in frames 320, 360 and 413 CSS pixels wide. The checks included character lock, an exact 1996 Impala selection, three-shot clipboard content, a saved take across reload, reopening it, catalog searches, an edit confirmation and text copy. The downloaded HTML file matched the build byte for byte after a fix to avoid serializing browser extensions.

No physical Samsung test, Safari test, screen-reader audit or downstream image generation was performed. The app builds text. These tests cannot establish rendered image fidelity or adoption.

## Recheck before tagging

- Run `node scripts/build.js --release` and inspect the generated diff.
- Run the full test command. Check the offline file after disconnecting from the network.
- Verify one touch device and a keyboard when available. Record which devices were actually used.
- Use a seeded scene with a chosen vehicle, then disable vehicles. Confirm that the model clears.
- Bookmark a take, close and reopen the browser, and compare copied text. Check export when local storage is restricted.
- Record meaningful changes in the changelog. Review public files for private material. Attach the single HTML file and its SHA-256 digest to a release when ready.
