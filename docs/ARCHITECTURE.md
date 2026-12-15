# DRIP Studio architecture

The engine and bundled catalog are shared by the CLI and the browser. See [engine details](ENGINE.md). The profile module validates names and copies resolved traits. Browser storage is local to the browser and may be unavailable. The offline download uses the static shell, never the live DOM.

## Limits

Profiles are private to this browser storage area. They are not encrypted. Browser clearing and device changes may remove them. The manual workflow packages the checked single-file build as a review artifact. It cannot publish the app.

## Release review

Run the checks in [CONTRIBUTING.md](../CONTRIBUTING.md) from a clean checkout. Check the intended diff, permissions, third-party terms and release notes. Keep the current release available until the new revision passes the same checks. Revert the change by a new commit if it fails. A passing check never publishes a release or changes repository access.
