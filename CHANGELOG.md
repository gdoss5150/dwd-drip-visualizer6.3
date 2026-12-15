# Changes

## 24.1.0 · Unreleased

- Save, load, lock and remove named character profiles locally. Store only resolved identity traits with each name. Clear stale reference instructions when switching characters.
- Reject duplicate names and ignore invalid stored records. Add a manual build artifact for offline testing.


## 24.0.1 · December 14, 2026

- Correct two substring filters. Panchromatic and orthochromatic monochrome can now be selected in black and white. Distortion of a surface no longer triggers the face-distortion rule for PS1 affine warp.
- Exercise the whole active catalog. Verify that 536 techniques can be pinned and that five deliberate exclusions stay blocked.

## 24.0.0 · December 14, 2026

Initial release candidate for this repository. Built from the December 11 v23 JavaScript app and data.

- Separate the reusable prompt compiler from browser state and the command line.
- Preserve four modes, seven intensity levels, a fifteen-slot format and the 9:16 default. Add a plain-text format and three coordinated shots.
- Add illustrated mode controls, compact phone layouts, search, compatible-only filtering, exact vehicle selection, prompt editing and local bookmarks.
- Resolve pinned effects against eligible locations before sampling. Check smartphone and Leica choices, warm-weather clothing, formalwear and vehicle access.
- Separate active techniques from the curated companion. Keep the original IDs.
- Include a downloadable app, release checks, issue templates and developer documentation.

The new selection logic can change a prompt compared with the same seed in v23. The old Python project and original files remain independent.
