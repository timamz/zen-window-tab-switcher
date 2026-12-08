# Zen Window Tab Switcher

A tabs-only Ctrl+Tab grid that stays inside the Zen Browser window. Wider windows show four columns, and narrower windows use fewer columns. Hold Ctrl and tap Tab to move the highlight, release Ctrl to switch, or press Escape to cancel.

![Tabs-only switcher in a non-fullscreen Zen window](preview.png)

## Status

Experimental browser-chrome mod. The JavaScript hooks into Zen’s existing Ctrl+Tab controller to preserve the browser’s most-recently-used ordering and selection behavior. The grid is an element inside the browser window, so it does not depend on positioning a native popup over the desktop.

## Install through Sine

This package is for Zen installations that **already have [Sine](https://github.com/CosmoCreeper/Sine)**. Open **Settings → Sine Mods**, paste `https://github.com/timamz/zen-window-tab-switcher` into the repository field, and choose **Install**. Sine's trust policy governs third-party JavaScript; this repository does not change it. This package is not listed in the Sine Store and cannot be loaded by stock Zen's CSS-only Mods registry.

Zen’s **Ctrl+Tab cycles through tabs in recently used order** setting must be on. The mod preserves that setting and honors the screen-reader opt-out. The Sine checkbox enables the switcher by default; disabling it restores the native switcher. No system settings or application files are edited by the mod.

The standalone `zen-window-tab-switcher.cfg` is retained for existing trusted browser-chrome setups. It is not needed for Sine.

## Verified behavior

Tested in disposable profiles on macOS with Zen 1.25b and 1.25.1b. Ctrl held across three Tab presses moves the highlight through the two-row grid; releasing Ctrl activates the highlighted tab. A 650 × 550 window uses three columns; the keyboard selection wraps and Escape leaves the active tab unchanged. The screenshot uses synthetic test tabs. The Sine entry script was additionally tested in a disposable Zen 1.24.3b profile with a test unload hook: it can attach, cycle, select, unload, and re-enable. Full installation via the Sine UI was not part of the test.

## License

MIT. This is an independent project and is not affiliated with Zen Browser or Mozilla.
