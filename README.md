# Zen Window Tab Switcher

A tabs-only Ctrl+Tab grid that stays inside the Zen Browser window. Wider windows show four columns, and narrower windows use fewer columns. Hold Ctrl and tap Tab to move the highlight, release Ctrl to switch, or press Escape to cancel.

![Tabs-only switcher in a non-fullscreen Zen window](preview.png)

## Status

Experimental browser-chrome mod. The JavaScript hooks into Zen’s existing Ctrl+Tab controller to preserve the browser’s most-recently-used ordering and selection behavior. The grid is an element inside the browser window, so it does not depend on positioning a native popup over the desktop.

The source is compatible with a trusted, privileged browser-chrome loader that supplies Gecko’s `Services` global and registers the script before browser-window startup. Opt-in requires `zen.windowTabSwitcher.enabled` and Zen’s recently-used Ctrl+Tab mode (`browser.ctrlTab.sortByRecentlyUsed`). This repository does not include a loader and does not change application signing, browser security settings, or OS permissions. A regular Zen Mods Registry theme or standard browser extension cannot load this browser-chrome JavaScript.

## Verified behavior

Tested in disposable profiles on macOS with Zen 1.25b and 1.25.1b. Ctrl held across three Tab presses moves the highlight through the two-row grid; releasing Ctrl activates the highlighted tab. A 650 × 550 window uses three columns; the keyboard selection wraps and Escape leaves the active tab unchanged. The screenshot uses synthetic test tabs.

## License

MIT. This is an independent project and is not affiliated with Zen Browser or Mozilla.
