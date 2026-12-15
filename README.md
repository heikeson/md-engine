# @heikeson/md-engine

简体中文 | [English](./README.en.md)

React 的 Markdown 渲染器，外加一个基于 CodeMirror 6 的编辑器。GFM 和数学公式都支持，
重点在下面这种写法：

```md
<Callout type="tip" title="提示">
  正文照样是 Markdown，`行内码`、[链接](https://example.com) 都正常。
</Callout>
```

这类尖括号容器不是渲染时拿正则抠出来的，而是跟标题、列表一样进 mdast。因此它们有位置信息，
可以序列化回原文，也可以整块换成你自己的组件。`md → AST → md` 走一遍，文本一个字都不变。

装了之后怎么用，看 [使用文档.md](./使用文档.md)（[English](./使用文档.en.md)）；接口签名、
诊断码与兼容边界看 [对接契约.md](./对接契约.md)（[English](./对接契约.en.md)）。

## 安装

```bash
npm install @heikeson/md-engine @heikeson/starui
# 需要交互式 Mermaid 图表时再装
npm install mermaid
```

- 需要 React 19 及以上；
- `@heikeson/starui` 是必需 peer，提供组件令牌与预编译样式；
- `mermaid` 是可选 peer，不装时 `<Mermaid>` 渲染为源码；
- 包里只有 ESM 入口，老 Jest 或 webpack 4 这类环境得自己过一层互操作。

## 快速开始

```tsx
import { MarkdownRenderer } from "@heikeson/md-engine";
import "@heikeson/md-engine/styles.css";

export default function Article({ content }: { content: string }) {
  return <MarkdownRenderer content={content} className="prose-site" />;
}
```

`prose-site` 别省，十一个容器的样式都挂在它下面。解析和渲染都不碰 `window`、`document`，
服务端可以直接调用，也适合构建期预渲染。

## 容器

| 容器 | 属性 | 子项 |
| --- | --- | --- |
| `Callout` | `type`（`note` `info` `tip` `important` `warning` `caution` `danger`，默认 `note`）、`title`、`icon` | 正文 |
| `Tabs` | 无 | `Tab`：`value`、`default` |
| `Steps` | 无 | `Step`：`title` |
| `Cards` | 无 | `Card`：`title`、`href`、`icon`、`description` |
| `Accordion` | 无 | `AccItem`：`title`、`type`（`open` / `close`） |
| `Files` | 无 | `Folder`：`name`、`defaultOpen`；`File`：`name`、`href`、`icon` |
| `TypeTable` | 无 | `TypeItem`：`name`、`type`、`default`、`required` |
| `Columns` | 无 | `Column`：`width` |
| `Timeline` | 无 | `TimelineItem`：`date`、`title`、`type` |
| `Video` | `src`、`poster`、`caption`、`width` | 自闭合 |
| `Image` | `src`、`alt`、`align`、`width`、`caption`、`zoom` | 自闭合 |
| `Mermaid` | `title`、`height` | 原始文本，内部不按 Markdown 解析 |
| `div` | `class`、`id` | 正文，属性透传到 DOM |

```md
<Tabs>
  <Tab value="npm">npm install @heikeson/md-engine @heikeson/starui</Tab>
  <Tab value="pnpm">pnpm add @heikeson/md-engine @heikeson/starui</Tab>
</Tabs>

<Cards>
  <Card title="快速开始" description="渲染一节的最小示例" href="/docs/start" />
</Cards>
```

书写规则（容器顶格、属性写法、自闭合、嵌套上限）、`Image` / `Video` 的宽度取值与完整示例见
[使用文档.md 第 3 节](./使用文档.md#3-容器语法)。

## 编辑器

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
      config={{ placeholder: "开始写作…" }}
    />
  );
}
```

受控组件，左边编辑右边预览，工具栏插入的容器骨架跟解析规则同名同属性。属性表、快捷键与
`uploadImage` 等配置见 [使用文档.md 第 5 节](./使用文档.md#5-编辑器)。

## 样式与主题

引一次 `@heikeson/md-engine/styles.css` 即可，内部已打包 StarUI 预编译样式，宿主不需要 Tailwind。
配色直接使用 StarUI 的 `--star-*` 令牌；祖先加 `.dark` 或 `[data-theme="dark"]` 就整体切暗色。
默认注册 `plain` 材质，要用其他材质，宿主用 StarUI 的 `StylePackProvider` 注册并在
`ThemeProvider surface="..."` 指定，被包裹的 `MarkdownRenderer` / `MarkdownEditor` 会自动跟随：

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

材质有明暗限制：`tech`、`macos` 仅支持暗色；`vintage`、`geometric`、`comic`、`cel`、`clay`
仅支持亮色；其余支持亮/暗。令牌覆盖、分片引入与注意事项见
[使用文档.md 第 9 节](./使用文档.md#9-样式主题与材质) 与
[对接契约.md](./对接契约.md) 第 10 节。

## 入口

```
@heikeson/md-engine                 解析、序列化、MarkdownRenderer、Provider
@heikeson/md-engine/editor          MarkdownEditor
@heikeson/md-engine/mermaid         交互式图表
@heikeson/md-engine/components      单个容器组件
@heikeson/md-engine/locales/zh-CN   语言包
@heikeson/md-engine/locales/en-US
@heikeson/md-engine/styles.css      整套样式
@heikeson/md-engine/styles/*        按组件拆分的样式分片
```

主入口不导出任何编辑器代码，也不加载 Mermaid。各入口的适用场景与 SSR 边界见
[使用文档.md 第 10 节](./使用文档.md#10-入口与-ssr-边界)。

## 开发

```bash
npm run dev        # playground，渲染和编辑器联调
npm run snapshot   # 静态快照，附带往返和诊断自检
npm run selfcheck  # 构建后跑解析、渲染、序列化断言
npm run typecheck  # tsc --noEmit
npm run build      # dist 和 dist/styles.css
```

改代码之前的约定（契约底线、新增容器的改动清单、提交与发版边界）见
[贡献指南.md](./贡献指南.md)（[English](./贡献指南.en.md)）。

发布包只包含 `dist`、`styles`、`README.md`、`README.en.md`、`使用文档.md`、`使用文档.en.md`、
`对接契约.md`、`对接契约.en.md` 与 `LICENSE`；`dev/`、`docs/`、`site/` 不随包发布。

## 兼容

已发布的东西不改：组件名、属性名、语义只增不改，新增配置项必须带默认值，样式类名和变量
由包提供。要改就是破坏性变更，得发大版本。

## 许可

MIT
