# Window Presets

A [Raycast](https://www.raycast.com/) extension for macOS that resizes and repositions the foreground window to custom saved presets.

Save presets that define a window size (in percent or pixels) and an alignment within the screen's visible area, then apply any preset to the frontmost window with a single command. Sizes given in percent adapt to whichever screen the window is on, so the same preset works across displays.

![demo](./assets/demo.png)

## Commands

- **Apply Window Preset** — browse your presets and apply one to the foreground window, or create, edit, and delete presets.

## Usage

1. Run **Apply Window Preset**.
2. Press `⌘N` to create a preset. Give it a name, a width and height (percent or pixels), and a horizontal/vertical alignment.
3. Select a preset and apply it to the foreground window. Raycast closes, focus returns to your previous app, and its front window is resized and moved.

Other shortcuts in the list: `⌘E` to edit, `⌃X` to delete.

## Permissions

Moving windows uses the macOS Accessibility API. The first time you apply a preset, grant Raycast access in **System Settings → Privacy & Security → Accessibility**, then try again.

## Development

```sh
npm install
npm run dev     # run the extension in development mode
npm run lint    # lint
npm run build   # build
```

Built with the [Raycast API](https://developers.raycast.com/). Window resizing is done via a JXA (`osascript -l JavaScript`) script that reads screen geometry from AppKit's `NSScreen` and moves the window through System Events.

## License

MIT
