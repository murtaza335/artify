# Artify 0.14.0 theme implementation plan

Ship three new editor themes alongside Tile Night and Bauhaus Day. The repository currently declares 0.13.1. Use 0.14.0 as the proposed feature release and confirm version availability on both registries before packaging.

## 1. Design the collection

| Picker label | VS Code base | Visual direction | Intended use |
| --- | --- | --- | --- |
| Artify Ink & Linen | `vs-dark` | Graphite, warm paper, brass and muted pigments | A restrained everyday theme |
| Artify Ultramarine Night | `vs-dark` | Deep navy, cobalt, mint and lavender | A dark theme with vivid syntax |
| Artify Carbon Contrast | `hc-black` | Near-black, bright text, cyan edges and yellow focus | Strong text contrast and explicit keyboard focus |

### Starting colors

Use these values for the first build. Tune secondary colors after checking real code, terminal output and selected text. The ratios below compare the proposed default code text with the plain editor surface only.

| Role | Ink & Linen | Ultramarine Night | Carbon Contrast |
| --- | --- | --- | --- |
| Editor | `#1C2024` | `#0D1220` | `#090A0C` |
| Sidebar and panel | `#171B1E` | `#090E1B` | `#000000` |
| Widget | `#252B30` | `#151E34` | `#15181D` |
| Code and variables | `#EAE4D8` | `#E8EFFF` | `#F3F6FA` |
| Comments | `#AEB3B2` | `#A8B6D2` | `#ABB7C6` |
| Keywords | `#C6A4CE` | `#B9A4FF` | `#FF9BC9` |
| Strings | `#B8CA9C` | `#8BDCCA` | `#A6E3A1` |
| Functions and links | `#9DC7D8` | `#85ACFF` | `#88DFFF` |
| Numbers and constants | `#D9AE79` | `#F1CA86` | `#FFD65A` |
| Focus | `#D9AE79` | `#85ACFF` | `#FFD65A` |
| Default text contrast | 12.94:1 | 16.20:1 | 18.27:1 |

- **Ink & Linen** takes its cues from printmaking. Give the editor the lightest large surface. Keep title and status bars charcoal, with brass limited to small details such as the active tab edge, focus ring and numbers. Use warm neutral punctuation so a dense file stays quiet.
- **Ultramarine Night** takes its cues from blue pigment studies. Use nested navy surfaces and a narrow cobalt active edge. Keep mint for strings and pale gold for values. Give selected text a blue wash and search results an amber outline so the two states are easy to tell apart.
- **Carbon Contrast** takes its cues from two-color screen prints. Use neutral borders to separate panes, yellow for keyboard focus and cyan for active elements. Give the cursor, matched brackets and search results distinct outlines. Pair errors and warnings with their existing icons or underlines. Keep the status bar dark outside special states such as debugging.

## 2. Establish a safe baseline

- [ ] Run `npm test` on the starting revision. Record existing failures and capture the two generated theme files for comparison.
- [ ] In an Extension Development Host, open the same TypeScript sample and a Git diff under both existing themes. Include comments, functions, types, string escapes, numbers and a diagnostic. Use this sample for every comparison.
- [ ] Open Play, place a puzzle piece, then preview another theme. Record whether the piece moves or the progress label resets. Repeat with a Splash stroke and an unsaved Studio composition. This distinguishes existing refresh behavior from regressions introduced by the new themes.

**Exit check** — The baseline includes reproducible screenshots, test results and a description of what happens during theme switching.

## 3. Make the generator support five themes

### Palette definitions and build

- [ ] In `scripts/palettes.js`, export one ordered array of the two existing palette objects and the three new ones. Update the two consumers in `scripts/build-themes.js` and `scripts/check-contrast.js` to use it. Preserve the existing palette exports if another caller has appeared.
- [ ] Keep the generator's `type` field as `dark` for all three palettes. Store the VS Code contribution base separately so Carbon uses the dark branches for guides, sidebar text, buttons and active tabs. Register its high-contrast identity through `contributes.themes[].uiTheme`.
- [ ] Use Ink & Linen to establish the set of required palette fields. Cover workbench surfaces, hover and focus states, status variants, TextMate and semantic tokens, six bracket levels, diagnostics, Git decorations, diff fills and all 16 ANSI entries. Give each theme its own values for these roles.
- [ ] Audit hard-coded defaults in `colors(p)`, especially terminal text, active guides, status hover and bright white labels. Use palette overrides where needed. Preserve the old defaults for existing themes. Check the final output after `p.extra` overrides.
- [ ] Reuse `tokenColors(p)` and `semanticTokenColors(p)`. Match function and method colors, type and class colors, and number and constant colors across both paths. Review language-specific scope precedence with **Developer: Inspect Editor Tokens and Scopes**.
- [ ] Generate all files with `npm run build:themes`. Repeat the build and compare output to confirm it is deterministic. Compare Tile Night and Bauhaus Day against the baseline.

### Manifest and generated files

Add these entries to `package.json` under `contributes.themes` and commit the generated JSON.

| Label | Path | uiTheme |
| --- | --- | --- |
| Artify Ink & Linen | `./themes/artify-ink-and-linen-color-theme.json` | `vs-dark` |
| Artify Ultramarine Night | `./themes/artify-ultramarine-night-color-theme.json` | `vs-dark` |
| Artify Carbon Contrast | `./themes/artify-carbon-contrast-color-theme.json` | `hc-black` |

- [ ] Check that labels and paths are unique, each registered file exists, the generated name matches its label, and every theme enables semantic highlighting. Fail the check if a palette is missing from the manifest or a contributed theme escapes generation.
- [ ] In a clean profile, search for Artify in **Preferences: Color Theme**. Confirm five results, Carbon in the high-contrast group, and the selected theme restored after window reload. Test the minimum supported VS Code version, 1.80, and a current stable version.

**Exit check** — All five themes load through the picker. Existing saved theme names resolve and the two original generated files match the baseline.

## 4. Validate contrast and interaction states

Extend `scripts/check-contrast.js` through the existing `npm run check:contrast` command. Use the generated theme's resolved foreground and background values for checks affected by fallbacks or overrides.

| Check | Proposed acceptance target |
| --- | --- |
| Existing theme pairs | Retain the current 4.5:1 checks and documented ANSI exemptions |
| New themes, default editor text | At least 7:1 |
| New themes, syntax, comments, UI text, line numbers and terminal text | At least 4.5:1 on their normal surfaces |
| Carbon, syntax and comments | At least 7:1 on the plain editor background |
| New themes, selected text and search results | At least 4.5:1 on the effective background |
| Carbon, essential borders, focus indicators and cursor | At least 3:1 against adjacent surfaces |

- [ ] Validate hex values and required fields before calculating ratios. Report the theme, role, foreground, resolved background, measured ratio and target for each failure. Compare unrounded ratios.
- [ ] The current luminance helper reads only RGB. Composite transparent fills over the underlying surface before measuring text. Test active and inactive selections, current line, find matches, inserted and removed lines, and terminal selections. Check representative combinations such as a selection on the active line.
- [ ] Cover buttons in normal and hover states, active and inactive tabs, tree selections, menus, input placeholders, status items and terminal foreground. Review ANSI black and bright black individually and document any exemption.
- [ ] For Carbon, set `contrastBorder`, `contrastActiveBorder` and `focusBorder`. Verify component-specific overrides for lists, tabs, input controls, editor groups, widgets, matched brackets and search. Check focus on both dark surfaces and filled buttons.
- [ ] Exercise the checker with a deliberately dim comment, an overly opaque selection and a mismatched manifest path in a temporary copy. Each should produce a useful failure. Run the final check on the intended palettes.

**Exit check** — Every measured pair meets its target. Keyboard focus, current selection and search matches can be distinguished at a glance, including in a grayscale preview. Report only the coverage actually tested.

## 5. Check Artify's own UI

Use the existing light and dark artwork palettes for this release. The new themes affect the editor and workbench. Artify's custom artwork continues to use its saved palette positions.

- [ ] Verify `src/views.js` resolves Carbon to dark artwork and Bauhaus Day to light. Check the Explorer, Palette, Gallery and all four Play modes after switching between dark, high-contrast and light themes.
- [ ] Inspect `media/play.css`, the Explorer styles in `src/views.js` and Gallery styles in `src/gallery.js`. Check keyboard focus, selected mode, category pills, swatches, guide visibility, Studio handles and disabled states. Prefer VS Code color variables with fallbacks for optional contrast colors.
- [ ] Trace theme refresh through `extension.js`, `PlayPanel.refresh()` and `sendAll()` in `src/play.js`. In `media/play.js`, an art message calls `startPuzzle()` or increments the Reform counter. Reproduce the baseline case before changing this path.
- [ ] If theme previews disrupt Play, skip redundant artwork refreshes when the artwork kind stays the same. For light/dark changes, distinguish repainting the same design from dealing a new one. Preserve puzzle positions and completion by piece index where the geometry matches. Confirm the deck and Reform count stay stable. Verify Splash strokes and unsaved Studio edits survive.
- [ ] Check that Gallery still applies Tile Night and Bauhaus Day from their matching movements. Direct users to **Preferences: Color Theme** for the full collection. Keep the existing five Gallery compositions and their artwork mappings.

**Exit check** — A user can preview the new palettes, return to Play and continue their work. Saved designs reopen correctly and SVG and PNG exports still work.

## 6. Review each theme in VS Code

Use the same font, zoom, sample project and window dimensions. Check every new theme against this matrix and smoke-test the original two.

| Surface | Review task |
| --- | --- |
| Editor | Read TypeScript with semantic highlighting on and off. Check Python, JSON, CSS and Markdown. Inspect nested brackets, punctuation and long comments. |
| Navigation | Use only the keyboard to move through Explorer, Quick Open, Command Palette, tabs and suggestions. Verify focus at each step. |
| Editing | Select text, search for a token, trigger a diagnostic, open hover and Peek Definition, and inspect a diff. |
| Terminal and status | Display ANSI colors, select output, start debugging and review errors, warnings and source-control decorations. |
| Artify | Reform, replay, place a puzzle piece, paint, edit a Studio design, save and reopen it. Preview each theme during the session. |

**Exit check** — Ink & Linen has restrained chrome, Ultramarine has distinguishable navy surfaces, and Carbon provides clear boundaries even when colors are hard to distinguish. Review any failure in the palette source and regenerate.

## 7. Prepare the release

- [ ] Update the two-theme description in `package.json`. Update the theme count, semantic highlighting copy and Gallery instructions in `README.md`. Keep Artify Play as the primary feature.
- [ ] Capture three real VS Code screenshots under `images/` using the same code, Explorer and selected token. Use `theme-ink-and-linen.png`, `theme-ultramarine-night.png` and `theme-carbon-contrast.png`. Include descriptive alt text. Verify that the README images resolve from the default branch before publishing.
- [ ] Add a `CHANGELOG.md` entry naming the three themes, the high-contrast option and the picker command. Include any verified refresh fix. Set the release version once in the source manifest.
- [ ] Run `npm test` and `git diff --check`. Inspect the generated files and confirm the diff is limited to the intended changes.
- [ ] Build the Marketplace VSIX with publisher `murtazabaig`. Build the Open VSX VSIX in a clean packaging copy with publisher `artify`. Confirm both contain all five theme files, correct labels and identical versions. The existing `.vscodeignore` excludes planning documents and screenshot assets.
- [ ] Install each VSIX in a separate test profile. Verify theme discovery, persistence and Play. Test an upgrade from 0.13.1 using an existing theme and saved artwork. After publication, verify the listings and install paths for `murtazabaig.artify` and `artify.artify`.

## Suggested commit sequence

1. Generalize palette generation and manifest validation with the two original themes.
2. Add Ink & Linen and Ultramarine Night with generated JSON and contrast checks.
3. Add Carbon Contrast, high-contrast UI states and checks for overlays.
4. Address reproduced webview issues and record the manual test results.
5. Update release metadata, screenshots, README and changelog.

## References

- [VS Code color theme guide](https://code.visualstudio.com/api/extension-guides/color-theme)
- [VS Code contrast and focus colors](https://code.visualstudio.com/api/references/theme-color#_contrast-colors)
