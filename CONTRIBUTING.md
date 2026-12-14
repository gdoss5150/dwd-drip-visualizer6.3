# Contribute to Drip Visualizer

You can contribute from a phone. A reproducible report is useful even without a code change.

## Reproduce a problem

Use a short test seed under **Scene**. Give the app version, mode, substyle, intensity, camera, treatment, vehicle, scene overrides and lock state. Include the smallest input that triggers the problem. Explain the expected result and what you saw. Redact personal text, references, unreleased lyrics and account information.

For a layout problem, include the browser, device width if known and the control that is difficult to reach. For a catalog error, provide the item ID or exact name. Distinguish a problem in the prompt from a downstream image service interpreting it differently.

## Prepare a pull request

1. Start a focused branch. Keep the change small enough to review.
2. For compiler changes, add a failing example under `tests/`, then fix it in `src/engine.js`. For UI changes, check the phone layout and keyboard navigation.
3. For new assets, give a source you have permission to share, a stable ID, visible description, family, modes and minimum intensity. Check overlapping meanings as well as spelling. Keep companion entries outside automatic selection.
4. Run `node --test tests/*.test.js` and `node scripts/build.js --release`. Review source and generated diffs together. Avoid committing credentials, browser history or local settings.
5. In the PR, describe what you actually tested. Leave untested devices and image rendering explicit.

## Review and release

The maintainer checks reports against a fixed seed, labels reproducible bugs and decides which changes to merge. Release changes should document the user-visible behavior, tested environments and remaining limitations. Avoid unrelated rewrites and bulk catalog changes in a bug fix.

Use the repository's private vulnerability reporting option if enabled for sensitive issues. Keep secrets and private examples out of public issues.
