# Click to Send for Hermes Desktop

Write multiline prompts and code without sending an unfinished draft. **Enter inserts a line break. Use the Send button to submit.**

[Download click-to-send.zip](https://github.com/nanan00/click-to-send/releases/latest/download/click-to-send.zip) · [Releases](https://github.com/nanan00/click-to-send/releases)

## Install

1. Download the release ZIP above, not GitHub’s source archive.
2. Extract it into your active Hermes profile’s `desktop-plugins` directory. The resulting file should be `<HERMES_HOME>/desktop-plugins/click-to-send/plugin.js`, without a second `click-to-send` folder.
3. Run **Reload desktop plugins** from the command palette or restart Hermes Desktop. Enable Click to Send in Plugins if needed.
4. In an empty draft, press Enter before typing anything important. Confirm the caret moves to the next line.

No build, npm install or Hermes core edits are required. To restore the original behavior, disable the plugin or move its folder outside `desktop-plugins` and reload.

## What changes

- Enter and Shift+Enter insert line breaks in the chat editor. Modified Enter shortcuts and Ctrl/Cmd+Shift+K are blocked there to prevent keyboard submission or queue actions. Use the mouse for suggestions normally accepted with Enter.
- While Hermes is responding, type a follow-up and click **Queue** at the far right. **Stop** stays to its left, even after the draft clears. Hermes controls when queuing is available and delivers the queued messages.
- The editor starts at one line and expands to ten visible lines, then scrolls internally. Small windows may scroll sooner. This is not a limit on message length.
- The rotating placeholder is hidden, excess spacing above multiline drafts is reduced, and the attachment button stays with the bottom controls.

The plugin does not store drafts or make network requests. Hermes still manages your messages. This is an unofficial Desktop plugin, tested on Windows with the Portal layout, not a CLI or web extension. It depends on editor markup and Chromium editing behavior. Recheck Enter after Hermes updates.

## Development

With Node.js 22.12+, Chrome and a Hermes source checkout with Desktop dependencies installed under `$HERMES_HOME/hermes-agent/apps/desktop`, run `node --check plugin.js` and `node test.cjs`. The Chrome fixture tests keyboard behavior, spacing, scrolling, button submission and cleanup without sending a live message.

## Related plugins

- [Left Navigation Toggle](https://github.com/nanan00/left-nav-toggle) hides and restores the navigation rail.
- [Persistent Chat Tabs](https://github.com/nanan00/persistent-chat-tabs) adds browser-style tabs and independent drafts.

All three work independently. [MIT license](LICENSE)
