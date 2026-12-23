<img src="https://raw.githubusercontent.com/murtaza335/artify/main/images/icon.png" alt="Artify logo" width="88">

# Artify

## Your AI writes code. You make art.

Artify is a creative playground inside VS Code. Generate endless artwork, solve geometric puzzles, splash paint, and build your own designs while your AI agent works.

**[Install for VS Code](https://marketplace.visualstudio.com/items?itemName=murtazabaig.artify) · [Install from Open VSX](https://open-vsx.org/extension/artify/artify)**

[![Open VSX version](https://img.shields.io/open-vsx/v/artify/artify)](https://open-vsx.org/extension/artify/artify)
[![MIT license](https://img.shields.io/github/license/murtaza335/artify)](https://github.com/murtaza335/artify/blob/main/LICENSE)

![Artify demo showing how to open Play, watch shards reform, fit a puzzle piece, splash paint, build in Studio, and switch to Bauhaus Day](https://raw.githubusercontent.com/murtaza335/artify/main/images/artify-demo.gif)

## Why Artify?

Waiting for Claude Code, OpenAI Codex, or GitHub Copilot to finish a task? Watching a build, test run, or deploy? Open Artify Play and make something in the time you have. Play opens on demand and works independently of your coding tools.

## Artify Play

Click **Artify Play** in the status bar or run **Artify: Play** from the Command Palette.

### Reform

Pick a category and watch scattered shards fly together into a fresh design. Press **Space** or enable auto-reform for a new composition every five seconds.

![Reform mode with category choices and generated shard art](https://raw.githubusercontent.com/murtaza335/artify/main/images/play-reform.png)

### Puzzle

Drag scattered shards back into place. Pieces snap into position when they get close. Turn on the faint guide for a hint, or use **Show answer** to see the whole design.

![Puzzle mode with scattered geometric pieces and an optional guide](https://raw.githubusercontent.com/murtaza335/artify/main/images/play-puzzle.png)

### Splash

Drag to throw paint, hold still to pour a puddle, and watch the drips run. Use number keys to change colors and **C** to clear the canvas. Save your painting or export it as PNG.

![Splash mode with paint swatches and a canvas covered in colorful splatters](https://raw.githubusercontent.com/murtaza335/artify/main/images/play-splash.png)

### Shape Studio

Build a composition from shapes. Arrange, resize, rotate, and recolor them, then adjust the layers or background. Save your design to edit later or let it appear in future Reform rounds.

![Studio mode with a shape picker, editing controls, and a custom composition](https://raw.githubusercontent.com/murtaza335/artify/main/images/play-studio.png)

## Endless generative artwork

Explore abstract art, original anime and cartoons, animals, nature, space, landscapes, geometry, art movements, and generative patterns. Artify deals forms like a shuffled deck, with a fresh seed for each composition.

![Nine Artify compositions spanning a color field, manga, a fox, a lily pond, a galaxy, mountains, geometry, Bauhaus, and a flow field](https://raw.githubusercontent.com/murtaza335/artify/main/images/artwork-gallery.png)

[Browse the full artwork catalog](https://github.com/murtaza335/artify/blob/main/docs/ARTWORK.md).

## Animated Explorer artwork

The **Artify** view in the Explorer starts with a geometric vase and picks up your editor's light or dark palette.

- **Reform** sends the shards flying into a new design.
- **Replay** runs the animation again for the current design.
- **Play** opens the interactive panel.
- Set `artify.explorerShapes` to a favorite category, `mine` for your Studio creations, or `all` to mix them.

<img src="https://raw.githubusercontent.com/murtaza335/artify/main/images/explorer-reform.png" alt="Artify in the Explorer with a geometric poster and Reform, Replay, and Play controls" width="370">

The **Palette** panel shows the active swatches. Run **Artify: Open Gallery** to explore five art movements, shuffle their compositions, and apply Tile Night or Bauhaus Day. The other themes are in **Preferences: Color Theme**.

## Art-inspired themes

Artify ships five color themes. Use **Preferences: Color Theme** and search for Artify to switch between them.

**Artify Tile Night** pairs a maroon-ink editor with a deep teal sidebar and ochre accents.

![JavaScript in VS Code with the Artify Tile Night theme](https://raw.githubusercontent.com/murtaza335/artify/main/images/theme-tile-night.png)

**Artify Bauhaus Day** pairs a warm white editor with a sky-blue sidebar and navy accents.

![The same JavaScript in VS Code with the Artify Bauhaus Day theme](https://raw.githubusercontent.com/murtaza335/artify/main/images/theme-bauhaus-day.png)

**Artify Ink & Linen** is a restrained everyday dark theme: graphite surfaces, warm paper text, and brass kept for small details such as the focus ring, the active tab edge and numbers.

**Artify Ultramarine Night** layers deep navy surfaces under cobalt, mint and lavender syntax. Selected text gets a blue wash and search results an amber outline, so the two are easy to tell apart.

**Artify Carbon Contrast** is a high-contrast dark theme for strong text contrast and explicit keyboard focus: neutral pane borders, cyan for active elements, yellow for focus, and separate outlines for the cursor, matching brackets and search results.

All five themes enable semantic highlighting. Artify's own artwork uses its dark palette in every dark and high-contrast dark theme, and its light palette in light themes. The project's contrast checks verify a 4.5:1 minimum for the tested syntax and interface color pairs in every theme. For the three newer themes, default editor text is checked at 7:1. Carbon Contrast also checks syntax and comments at 7:1, and borders, focus indicators and the cursor at 3:1.

## Save and export

- **Reform and Puzzle** can save designs to your personal collection. Reopen a saved design in Reform to export it as **SVG**.
- **Splash** can save and reopen paintings and export the canvas as **PNG**.
- **Studio** can reopen editable designs and export them as **SVG**. Saved Studio designs can reappear in Play and the Explorer, and their colors follow the active light or dark palette.

Saved artwork stays in local extension storage across workspaces. The shared artwork deck remembers its progress between sessions. Run **Artify: Start New Round** for a fresh shuffle.

## Installation

| Editor | Install | Extension ID |
| --- | --- | --- |
| VS Code | [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=murtazabaig.artify) | `murtazabaig.artify` |
| VSCodium | [Open VSX](https://open-vsx.org/extension/artify/artify) | `artify.artify` |

Open the **Extensions** panel with **Ctrl+Shift+X** on Windows and Linux or **Cmd+Shift+X** on macOS. Search for the ID for your editor and select **Install**.

In Cursor or Windsurf, look for `artify.artify` in your editor's Extensions panel if it uses an Open VSX catalog.

From the command line, use the command for your editor.

```sh
code --install-extension murtazabaig.artify
codium --install-extension artify.artify
```

## Quick start

1. Install Artify.
2. Open the Command Palette with **Ctrl+Shift+P** on Windows and Linux or **Cmd+Shift+P** on macOS.
3. Run **Artify: Play** and choose a mode.

Use the **Artify Play** status bar shortcut on your next break. To hide it, turn off `artify.showStatusBarButton`.

## Privacy and offline use

Artify generates artwork locally and works offline after installation. Its webviews use a restrictive content security policy, and Artify makes no network requests. Saved work stays on your device. Artify uses your editor's existing file and product icons.

## Development

Run `npm test` to rebuild the themes and check contrast, artwork, and deck behavior. Edit `scripts/palettes.js` for theme changes or `src/shapes/` for artwork, then press **F5** to open an Extension Development Host. Run `node scripts/contact-sheet.js [formId ...]` to preview forms across seeds and both palettes.

For a release, bump the version, package with `npx @vscode/vsce package`, and use the matching publisher for each registry. The Marketplace package uses `murtazabaig`. Build the Open VSX package with `artify` as the publisher in a packaging copy, then publish that VSIX with `npx ovsx publish <open-vsx-package>.vsix -p <token>`.

[Changelog](https://github.com/murtaza335/artify/blob/main/CHANGELOG.md) · [Report an issue](https://github.com/murtaza335/artify/issues) · [MIT license](https://github.com/murtaza335/artify/blob/main/LICENSE)
