# @heikeson/md-engine

[简体中文](./README.md) | English

A Markdown renderer for React, plus an editor built on CodeMirror 6. GFM and math are supported.
The interesting part is this:

```md
<Callout type="tip" title="Heads up">
  The body is still Markdown — `inline code` and [links](https://example.com) work as usual.
</Callout>
```

These angle-bracket containers are not scraped out of the rendered HTML with a regex; they land in
the mdast just like headings and lists. They therefore carry position info, can be serialized back
to the source, and can be swapped for your own component as a whole block. Run `md → AST → md` and
the text comes back byte for byte.

For a full guide after installing, read [使用文档.en.md](./使用文档.en.md) (Chinese:
[使用文档.md](./使用文档.md)); for signatures, diagnostic codes and compatibility boundaries, see
[the integration contract](./对接契约.en.md) (Chinese: [对接契约.md](./对接契约.md)).

## Install

```bash
npm install @heikeson/md-engine @heikeson/starui
# only when interactive Mermaid diagrams are needed
npm install mermaid
```

- Requires React 19 or later;
- `@heikeson/starui` is a required peer, supplying component tokens and precompiled styles;
- `mermaid` is an optional peer — without it, `<Mermaid>` renders as source;
- The package ships ESM only; older Jest or webpack 4 setups need their own interop layer.

## Quick start

```tsx
import { MarkdownRenderer } from "@heikeson/md-engine";
import "@heikeson/md-engine/styles.css";

export default function Article({ content }: { content: string }) {
  return <MarkdownRenderer content={content} className="prose-site" />;
}
```

Do not drop `prose-site` — the styles for all eleven containers hang off it. Parsing and rendering
never touch `window` or `document`, so the server can call them directly and prerendering works too.

## Containers

| Container | Props | Children |
| --- | --- | --- |
| `Callout` | `type` (`note` `info` `tip` `important` `warning` `caution` `danger`, default `note`), `title`, `icon` | body |
| `Tabs` | none | `Tab`: `value`, `default` |
| `Steps` | none | `Step`: `title` |
| `Cards` | none | `Card`: `title`, `href`, `icon`, `description` |
| `Accordion` | none | `AccItem`: `title`, `type` (`open` / `close`) |
| `Files` | none | `Folder`: `name`, `defaultOpen`; `File`: `name`, `href`, `icon` |
| `TypeTable` | none | `TypeItem`: `name`, `type`, `default`, `required` |
| `Columns` | none | `Column`: `width` |
| `Timeline` | none | `TimelineItem`: `date`, `title`, `type` |
| `Video` | `src`, `poster`, `caption`, `width` | self-closing |
| `Image` | `src`, `alt`, `align`, `width`, `caption`, `zoom` | self-closing |
| `Mermaid` | `title`, `height` | raw text, not parsed as Markdown |
| `div` | `class`, `id` | body; attributes pass through to the DOM |

```md
<Tabs>
  <Tab value="npm">npm install @heikeson/md-engine @heikeson/starui</Tab>
  <Tab value="pnpm">pnpm add @heikeson/md-engine @heikeson/starui</Tab>
</Tabs>

<Cards>
  <Card title="Quick start" description="Smallest example that renders a section" href="/docs/start" />
</Cards>
```

Writing rules (containers at column 0, attribute syntax, self-closing tags, nesting limit),
`Image` / `Video` width values and more examples live in section 3 of
[使用文档.en.md](./使用文档.en.md#3-container-syntax).

## Editor

```tsx
"use client";

import { useState } from "react";
import { MarkdownEditor } from "@heikeson/md-engine/editor";
import "@heikeson/md-engine/styles.css";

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

A controlled component: edit on the left, preview on the right, and snippets inserted by the toolbar
share names and props with the parsing rules. Props, shortcuts and options such as `uploadImage` are
in section 5 of [使用文档.en.md](./使用文档.en.md#5-editor).

## Styles and themes

Import `@heikeson/md-engine/styles.css` once (it already bundles StarUI's precompiled styles, so no
Tailwind is required). Colors come directly from StarUI's `--star-*` tokens; add `.dark` or
`[data-theme="dark"]` on an ancestor to switch to dark. The `plain` material is registered by
default; to use another material, register packs with StarUI's `StylePackProvider` and pick one with
`ThemeProvider surface="..."` — wrapped `MarkdownRenderer` / `MarkdownEditor` instances follow
automatically:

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

Material packs have light/dark limits: `tech` and `macos` are dark-only; `vintage`, `geometric`,
`comic`, `cel` and `clay` are light-only; the rest support both. Token overrides, per-slice imports
and caveats are covered in section 9 of [使用文档.en.md](./使用文档.en.md#9-styles-themes-and-materials)
and section 10 of [the integration contract](./对接契约.en.md).

## Entries

```
@heikeson/md-engine                 parse, serialize, MarkdownRenderer, Provider
@heikeson/md-engine/editor          MarkdownEditor
@heikeson/md-engine/mermaid         interactive diagrams
@heikeson/md-engine/components      individual container components
@heikeson/md-engine/locales/zh-CN   locale bundle
@heikeson/md-engine/locales/en-US
@heikeson/md-engine/styles.css      all styles in one file
@heikeson/md-engine/styles/*        per-component style slices
```

The main entry exports no editor code at all and does not load Mermaid. When to import each entry
and the SSR boundaries are in section 10 of [使用文档.en.md](./使用文档.en.md#10-entries-and-ssr-boundaries).

## Development

```bash
npm run dev        # playground for renderer + editor work
npm run snapshot   # static snapshot with roundtrip and diagnostics self-checks
npm run selfcheck  # parse, render and serialize assertions against the build
npm run typecheck  # tsc --noEmit
npm run build      # dist and dist/styles.css
```

Before touching code, read the conventions (contract limits, the checklist for adding a container,
commit and release boundaries) in [contributing](./贡献指南.en.md) (Chinese original:
[贡献指南.md](./贡献指南.md)).

The published package ships only `dist`, `styles`, `README.md`, `README.en.md`, `使用文档.md`,
`使用文档.en.md`, `对接契约.md`, `对接契约.en.md` and `LICENSE`; `dev/`, `docs/` and `site/` are not
published.

## Compatibility

Shipped API stays put: component names, prop names and semantics only grow, new config options must
carry a default, and style class names and variables are supplied by the package. Anything else is a
breaking change and needs a major version.

## License

MIT
