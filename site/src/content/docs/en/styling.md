# Styles and tokens

`@heikeson/md-engine/styles.css` is `styles/index.css` bundled into one file, and all of it is plain CSS: no `@apply`, no Tailwind. Component UI is built on `@heikeson/starui`; its precompiled `styles.standalone.css` is bundled, so hosts do not need Tailwind. Colors, radii, fonts and shadows **use StarUI's `--star-*` tokens directly** — there is no `--lkes-*` namespace or token mapping any more.

## StarUI tokens

Token defaults come from StarUI: light on `:root`, dark on `.dark` and `[data-theme="dark"]` ancestor scopes. Tokens commonly read by engine components:

| Group | Tokens | Purpose |
|---|---|---|
| Surfaces | `--star-bg` / `--star-surface` / `--star-surface-2` / `--star-surface-3` | Page background, card surface, tinted fills (table head / code / row hover) |
| Text | `--star-fg` / `--star-fg-2` / `--star-fg-3` | Body text, secondary text, muted text |
| Borders & emphasis | `--star-border` / `--star-border-strong` / `--star-primary` / `--star-primary-hover` / `--star-primary-fg` / `--star-primary-soft` / `--star-ring` | Lines, emphasis (active underline / expander / card hover), focus ring |
| Semantic | `--star-danger` / `--star-success` / `--star-warning` / `--star-info` (plus each `-soft` / `-hover` / `-fg` / `-ring`) | Callout tones, Timeline markers, chart series |
| Shape & type | `--star-radius-xs/sm/md/lg` / `--star-overlay` / `--star-font-sans` / `--star-font-mono` / `--star-shadow-*` | Corners, scrim, font stacks, shadows |

Components resolve `var(--star-*)` on the element, so adding `.dark` or `[data-theme="dark"]` to an ancestor switches Callout, Tabs, Steps, Cards, Accordion, Files, TypeTable, Image and the editor at once.

<Callout type="tip" title="The host does one thing">
  Add `dark` (or `data-theme="dark"`) to `<html>` or any ancestor. StarUI's dark tokens take over — no configuration, no extra dark stylesheet.
</Callout>

## Material packs (StarUI)

The engine's renderer and editor register the `plain` material by default (root node emits `data-star-surface="plain"`), so no configuration is needed. Additional materials are registered by the host through StarUI: mount packs with `StylePackProvider` and pick one via `ThemeProvider surface="..."`. The engine detects the outer material context and follows it automatically — **no extra engine config is required**.

```tsx
import { ThemeProvider } from "@heikeson/starui";
import { StylePackProvider } from "@heikeson/starui/theme-provider";
import { plainStylePack } from "@heikeson/starui/style-packs/plain";
import { sketchStylePack } from "@heikeson/starui/style-packs/sketch";

<StylePackProvider packs={[plainStylePack, sketchStylePack]}>
  <ThemeProvider surface="sketch">
    <MarkdownRenderer content={content} className="prose-site" />
  </ThemeProvider>
</StylePackProvider>;
```

<Callout type="warning" title="Some materials only support light or dark">
  A pack's `tone` declares which color scheme it supports: **`tech` and `macos` are dark-only**; **`vintage`, `geometric`, `comic`, `cel` and `clay` are light-only**. Use dark-only packs under a dark scope (`.dark` ancestor, or `ThemeProvider colorScheme="dark"`), and light-only packs in light mode (never under `.dark`). Using them in the opposite scheme causes low contrast and breaks the intended look.
</Callout>

| Material | id | Color scheme |
|---|---|---|
| Plain | `plain` | light / dark |
| Hand-drawn Sketch | `sketch` | light / dark |
| Tech | `tech` | **dark only** |
| Pixel Art | `pixel` | light / dark |
| Neo Brutalist | `brutal` | light / dark |
| Neumorphic | `neumorphic` | light / dark |
| Organic | `organic` | light / dark |
| Vintage | `vintage` | **light only** |
| Geometric Bold | `geometric` | **light only** |
| Comic | `comic` | **light only** |
| Cel-shaded | `cel` | **light only** |
| Claymorphism | `clay` | **light only** |
| Notion | `notion` | light / dark |
| Liquid Glass | `liquid-glass` | light / dark |
| macOS Frosted | `macos` | **dark only** |

Dark-only example (using `colorScheme="dark"` so the material scope enters dark mode):

```tsx
import { ThemeProvider } from "@heikeson/starui";
import { StylePackProvider } from "@heikeson/starui/theme-provider";
import { techStylePack } from "@heikeson/starui/style-packs/tech";

<StylePackProvider packs={[techStylePack]}>
  <ThemeProvider surface="tech" colorScheme="dark">
    <MarkdownRenderer content={content} className="prose-site" />
  </ThemeProvider>
</StylePackProvider>;
```

Material packs act on built-in engine components (Callout, Tabs, Accordion, Cards, Files, TypeTable, Image, Timeline, Steps), the Mermaid toolbar and the editor shell through `--star-*` tokens and `data-star-*` hooks. To re-theme, override StarUI's `--star-*` tokens directly (preferably at `:root` or `.dark`).

## Scope

| Stylesheet | Selector prefix | Needs `prose-site` |
|---|---|---|
| `callout` / `tabs` / `steps` / `cards` / `accordion` / `files` / `type-table` / `image` | `.prose-site …` | yes |
| `mermaid` | `.lkes-mermaid …` | no |
| `editor` | `.md-editor …` | no |

`MarkdownRenderer` renders `<div className={className}>`, so `className="prose-site"` goes on that element. Without the class, StarUI's precompiled styles still provide basic fallbacks, but engine layout / spacing and host override hooks (`.callout`, `.card`, `.type-table`, `.lkes-mermaid`, `.md-editor`) do not apply.

## Overriding

Redeclare StarUI's tokens in ordinary CSS (outside `@layer`). Package component rules live in `@layer lkes.components`, and unlayered declarations win, so there is no import-order fight.

```css
/* Brand colour */
:root {
  --star-primary: #4f46e5;
  --star-ring: #4f46e5;
}

.dark {
  --star-primary: #8b8cf0;
  --star-ring: #8b8cf0;
}
```

Declaring them on the content container scopes the change to that block.

<Callout type="important" title="Unlayered element resets win too">
  Host rules such as `button { border: 0 }` or `* { margin: 0 }` also outrank `@layer lkes.components`.
  When a button loses its border, check the host's own element resets before reaching for `!important`.
</Callout>

`Callout` is built on StarUI Alert: `note` / `info` use the `info` tone, `tip` uses `success`, `important` / `warning` use `warning`, and `caution` / `danger` use `danger` (the fumadocs aliases `warn` / `error` / `success` / `idea` map onto those existing tones). Backgrounds and text are derived from the matching `--star-*` semantic tokens, so light/dark and material packs share one set of rules; to recolour one branch, override `--star-info` / `--star-success` / `--star-warning` / `--star-danger`.

## Per-component imports

If you do not want the whole stylesheet, take only the slices you need:

```ts
import "@heikeson/md-engine/styles/tokens.css";
import "@heikeson/md-engine/styles/callout.css";
```

<Files>
  <Folder name="styles" defaultOpen>
    <File name="index.css" />
    <File name="tokens.css" />
    <File name="callout.css" />
    <File name="tabs.css" />
    <File name="accordion.css" />
    <File name="cards.css" />
    <File name="files.css" />
    <File name="type-table.css" />
    <File name="columns.css" />
    <File name="timeline.css" />
    <File name="image.css" />
    <File name="video.css" />
    <File name="steps.css" />
    <File name="mermaid.css" />
    <File name="editor.css" />
    <File name="engine.css" />
  </Folder>
</Files>

- `index.css` aggregates the slices (`tokens.css` also pulls StarUI's precompiled styles and the static `plain` material).
- `tokens.css` must come before the component slices, otherwise their `var(--star-*)` lookups fall back to the inline values.
- `engine.css` is the old path forwarding entry; its whole content is `@import "./index.css";`.

## Mermaid palette derives from material tokens

Diagrams use a `--star-chart-*` set (`bg` / `fg` / `node` / `node-border` / `line` / `series-1` … `series-6`) declared on `.lkes-mermaid`. Its defaults are derived from StarUI `--star-*`, so diagrams follow material pack switches; you can still override `--star-chart-*` in any scope or use `configureChartTheme` — see **Editor and diagrams**.

## Three hard constraints

<Accordion>
  <AccItem title="Syntax only grows" type="open">Published component names, attribute names and semantics are only added, never changed. Existing content needs no migration.</AccItem>
  <AccItem title="Config only grows" type="close">New options must ship with defaults and must not change existing behaviour.</AccItem>
  <AccItem title="Styles ship with the package" type="close">Class names come from the package; consumers override variables, not class names.</AccItem>
</Accordion>

Violating any of them breaks existing content, and this project does not migrate content.
