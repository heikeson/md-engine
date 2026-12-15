# Integration guide

This guide follows "what to install → what to import → where it runs". Each step is verifiable on its own: render one container first, then add the editor and diagrams, then wire up themes and materials.

## Install

<Callout type="note" title="Required dependencies">
  The engine is ESM-only and requires React 19+ and Node 20+ (the latter two constrain development and publishing only).
  `@heikeson/starui` supplies component tokens and precompiled styles; it is a required peer and must be installed alongside the engine.
</Callout>

<Tabs>
  <Tab value="npm">npm install @heikeson/md-engine @heikeson/starui</Tab>
  <Tab value="pnpm">pnpm add @heikeson/md-engine @heikeson/starui</Tab>
  <Tab value="yarn">yarn add @heikeson/md-engine @heikeson/starui</Tab>
</Tabs>

The optional peer `mermaid` is only needed for interactive diagrams: `npm install mermaid`. Without it, `<Mermaid>` still renders a source skeleton and never throws.

## Entry points

| Entry | Contains | Import it when |
|---|---|---|
| `@heikeson/md-engine` | `parse` / `serialize` / `roundtrip` / `MarkdownRenderer` / `mdxComponents` | Reading pages, SSR, content processing |
| `@heikeson/md-engine/editor` | `MarkdownEditor` and text actions | Authoring pages, client only |
| `@heikeson/md-engine/components` | Component map, for single-component overrides | Custom rendering |
| `@heikeson/md-engine/mermaid` | Interactive diagrams and export helpers | When zoom and export are needed, client only |
| `@heikeson/md-engine/locales/zh-CN`, `/en-US` | Built-in UI language packs | Custom locale loading |
| `@heikeson/md-engine/styles.css` | Bundled plain CSS, including StarUI standalone styles | Once per site |
| `@heikeson/md-engine/styles/*` | Per-component CSS slices | When you only need part of the stylesheet |

The main entry contains no CodeMirror; the editor entry contains no mermaid. Choose entries deliberately so reading pages do not carry authoring and diagram code.

## Styles and the first block

```tsx
import { MarkdownRenderer } from "@heikeson/md-engine";
import "@heikeson/md-engine/styles.css";

const content = `
<Callout type="tip" title="First block">
  The container body is still Markdown: \`inline code\` works here.
</Callout>
`;

export default function Article() {
  return <MarkdownRenderer content={content} className="prose-site" />;
}
```

`MarkdownRenderer` outputs `<div className={className}>…</div>`, so `prose-site` has to sit on that element. Without it the DOM and text still render, but layout, spacing and tone colours do not apply.

For a partial stylesheet, import tokens before component slices:

```ts
import "@heikeson/md-engine/styles/tokens.css";
import "@heikeson/md-engine/styles/callout.css";
import "@heikeson/md-engine/styles/tabs.css";
```

`styles.css` already aggregates every slice and StarUI's `styles.standalone.css`. Hosts need no Tailwind, PostCSS or theme variables.

## SSR and client boundaries

<Steps>
  <Step title="Safe on the server">`parse`, `serialize`, `normalizeMarkdown`, `roundtrip` and `MarkdownRenderer` never read `window`, so they work directly in `renderToString` or build-time prerendering.</Step>
  <Step title="Editor is client-only">`MarkdownEditor` depends on CodeMirror and the DOM. In frameworks such as Next.js, put it in a `"use client"` component or dynamically `import()` it before mounting.</Step>
  <Step title="Diagrams enhance progressively">`<Mermaid>` in the main entry only renders a source skeleton; merge `mermaidComponents` on the client to make it interactive.</Step>
</Steps>

<Callout type="warning" title="Do not lowercase the override key">
  Overrides are looked up by hast `tagName`, so the key must be uppercase `Mermaid`. Lowercase does not throw; the diagram simply stays a source skeleton.
</Callout>

## Editor and diagrams

```tsx
"use client";

import { useState } from "react";
import { MarkdownEditor } from "@heikeson/md-engine/editor";

export default function EditorPage() {
  const [value, setValue] = useState("");
  return (
    <MarkdownEditor
      value={value}
      onChange={setValue}
      view="split"
      config={{ placeholder: "Start writing…" }}
    />
  );
}
```

To enhance the preview with interactive diagrams, merge the component map on the client instead of changing the editor entry's dependencies:

```tsx
"use client";
import { mdxComponents } from "@heikeson/md-engine";
import { mermaidComponents } from "@heikeson/md-engine/mermaid";

const components = { ...mdxComponents, ...mermaidComponents };
// pass as config={{ rendererConfig: { components } }}
```

`value` / `onChange` are owned by the host; `view` is read only at mount time, so give the editor a new `key` when switching views externally. See **Editor and diagrams** for the full parameter list.

## Themes, tokens and materials

Component colours read StarUI `--star-*` tokens directly; the old `--lkes-*` bridge is gone. Add `dark` (or `data-theme="dark"`) to `<html>` or any ancestor to switch to dark tokens — no extra stylesheet is required.

Materials are registered by the host; engine components, the editor shell and Mermaid diagrams follow along:

```tsx
import { ThemeProvider, StylePackProvider } from "@heikeson/starui/theme-provider";
import { techStylePack } from "@heikeson/starui/style-packs/tech";

<StylePackProvider packs={[techStylePack]} inject="tech">
  <ThemeProvider surface="tech" colorScheme="dark">
    <Article />
  </ThemeProvider>
</StylePackProvider>;
```

<Callout type="warning" title="Materials have a preferred colour scheme">
  `tech` and `macos` are dark-only; `vintage`, `geometric`, `comic`, `cel` and `clay` are light-only. Placing them in the opposite scheme causes low contrast — switch the scope's colour scheme together with the material.
</Callout>

To change brand colours, override StarUI tokens directly. Package component rules live in `@layer lkes.components`, so unlayered declarations win:

```css
:root {
  --star-primary: #4f46e5;
  --star-ring: #4f46e5;
}
.dark {
  --star-primary: #8b8cf0;
}
```

Diagrams use a separate `--star-chart-*` set whose defaults derive from `--star-*`; override those only when a chart needs its own palette, or call `configureChartTheme`.

## Unpublished local builds

<Steps>
  <Step title="Build dist first">Run `npm run build` in the engine repository. The published package contains only `dist/`, `styles/` and docs, never `src/`.</Step>
  <Step title="Pack a tarball">Run `npm pack` to get `heikeson-md-engine-<version>.tgz`.</Step>
  <Step title="Install it in the consumer">Run `npm install ../md-engine/heikeson-md-engine-<version>.tgz @heikeson/starui`, replacing the path with your actual directory.</Step>
  <Step title="Verify before publishing">Use `npm pack --dry-run` to check the file list, and confirm React and StarUI each resolve to a single instance to avoid hydration errors from duplicate React.</Step>
</Steps>

`npm install ../md-engine` also works, but a tarball reproduces the published result more faithfully. `npm link` makes duplicated peers more likely; when debugging, dedupe `react` and `react-dom` in the host bundler.

## Integration checklist

<Tabs>
  <Tab value="Reading page">A `<Callout>` renders with border and tone colour; no errors, and `roundtrip` returns the source byte-for-byte.</Tab>
  <Tab value="Authoring page">The editor accepts input, toolbar actions work, and source/preview scrolling stays in sync.</Tab>
  <Tab value="Diagram page">`<Mermaid>` becomes an SVG on the client and the toolbar can zoom and export.</Tab>
  <Tab value="Theming">Toggling `.dark` or a material pack changes components, the editor shell and diagrams together.</Tab>
</Tabs>

## Where to go next

- **Container syntax**: the writing rules for all 11 containers plus the generic `div`.
- **Styles and tokens**: the full token table, material colour-scheme limits and per-component imports.
- **Integration contract**: the repository-root `对接契约.md` is the stability boundary; content syntax and configuration APIs only grow.
