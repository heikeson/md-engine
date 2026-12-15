# 外部接入指南

这篇按「装什么 → 引什么 → 在哪里跑」的顺序讲一遍。每一步都能单独验证：先让一段容器正常渲染，再加编辑器与图表，最后接主题和材质。

## 安装

<Callout type="note" title="必需依赖">
  引擎是 ESM-only，要求 React 19 及以上、Node 20 及以上（后两者只约束开发与发布）。
  `@heikeson/starui` 提供组件令牌与预编译样式，是必需 peer，必须和引擎一起安装。
</Callout>

<Tabs>
  <Tab value="npm">npm install @heikeson/md-engine @heikeson/starui</Tab>
  <Tab value="pnpm">pnpm add @heikeson/md-engine @heikeson/starui</Tab>
  <Tab value="yarn">yarn add @heikeson/md-engine @heikeson/starui</Tab>
</Tabs>

可选 peer `mermaid` 只在需要交互式图表时安装：`npm install mermaid`。不装时 `<Mermaid>` 仍渲染源码骨架，不会抛错。

## 入口清单

| 入口 | 内容 | 什么时候引入 |
|---|---|---|
| `@heikeson/md-engine` | `parse` / `serialize` / `roundtrip` / `MarkdownRenderer` / `mdxComponents` | 阅读页、SSR、内容处理 |
| `@heikeson/md-engine/editor` | `MarkdownEditor` 与文本动作 | 后台写作页，客户端 |
| `@heikeson/md-engine/components` | 组件映射表，单独覆盖某个组件时取 | 自定义渲染 |
| `@heikeson/md-engine/mermaid` | 交互式图表与导出工具 | 需要缩放、导出时，客户端 |
| `@heikeson/md-engine/locales/zh-CN`、`/en-US` | 内置界面语言包 | 自定义语言装载 |
| `@heikeson/md-engine/styles.css` | 打包后的原生 CSS，已含 StarUI 独立样式 | 每个站点引入一次 |
| `@heikeson/md-engine/styles/*` | 按组件拆分的样式分片 | 只想引入部分组件时 |

主入口不含 CodeMirror；编辑器入口不含 mermaid。按需选择入口，阅读页就不会背上写作与图表的体积。

## 样式与第一段内容

```tsx
import { MarkdownRenderer } from "@heikeson/md-engine";
import "@heikeson/md-engine/styles.css";

const content = `
<Callout type="tip" title="第一段">
  容器体仍然是 Markdown，可以写 \`行内码\`。
</Callout>
`;

export default function Article() {
  return <MarkdownRenderer content={content} className="prose-site" />;
}
```

`MarkdownRenderer` 的输出是 `<div className={className}>…</div>`，所以 `prose-site` 必须加在这一层；否则 DOM 和文本照常输出，但布局、间距与状态色不会生效。

只想取部分样式时，先引令牌再引组件分片：

```ts
import "@heikeson/md-engine/styles/tokens.css";
import "@heikeson/md-engine/styles/callout.css";
import "@heikeson/md-engine/styles/tabs.css";
```

`styles.css` 已经把所有分片与 StarUI 的 `styles.standalone.css` 汇总好，宿主不需要 Tailwind、PostCSS 或额外主题变量。

## SSR 与客户端边界

<Steps>
  <Step title="服务端可用">`parse`、`serialize`、`normalizeMarkdown`、`roundtrip` 与 `MarkdownRenderer` 都不读 `window`，可在 `renderToString` 或构建期预渲染中直接调用。</Step>
  <Step title="编辑器只在客户端">`MarkdownEditor` 依赖 CodeMirror 与 DOM。在 Next.js 这类框架里放进标记了 `"use client"` 的组件，或动态 `import()` 后再挂载。</Step>
  <Step title="图表按需增强">主入口的 `<Mermaid>` 只输出源码骨架；客户端合并 `mermaidComponents` 后才变成可交互图表。</Step>
</Steps>

<Callout type="warning" title="不要把覆写表写反">
  覆写按 hast 的 `tagName` 查表，键名必须是大写 `Mermaid`。写成小写不会报错，只会静默停留在源码骨架。
</Callout>

## 编辑器与图表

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
      config={{ placeholder: "开始写作…" }}
    />
  );
}
```

要给预览加交互图表，在客户端合并组件表，而不是改编辑器入口的依赖：

```tsx
"use client";
import { mdxComponents } from "@heikeson/md-engine";
import { mermaidComponents } from "@heikeson/md-engine/mermaid";

const components = { ...mdxComponents, ...mermaidComponents };
// 传给 config={{ rendererConfig: { components } }}
```

`value` / `onChange` 由宿主持有；`view` 只在挂载时读取，需要外部切换视图时给编辑器换 `key` 重挂载。完整参数见 **编辑器与图表**。

## 主题、令牌与材质

组件配色直接读 StarUI 的 `--star-*`，不再经过旧的 `--lkes-*` 桥接。给 `<html>` 或任意祖先加 `dark`（或 `data-theme="dark"`）即可切换暗色，不需要额外样式文件。

材质由宿主注册，引擎组件、编辑器外壳与 Mermaid 图表会一起跟随：

```tsx
import { ThemeProvider, StylePackProvider } from "@heikeson/starui/theme-provider";
import { techStylePack } from "@heikeson/starui/style-packs/tech";

<StylePackProvider packs={[techStylePack]} inject="tech">
  <ThemeProvider surface="tech" colorScheme="dark">
    <Article />
  </ThemeProvider>
</StylePackProvider>;
```

<Callout type="warning" title="材质有明暗限制">
  `tech` 与 `macos` 仅支持暗色；`vintage`、`geometric`、`comic`、`cel`、`clay` 仅支持亮色。把材质放进相反的明暗环境会出现对比度不足，切换时应同时切换作用域的明暗。
</Callout>

要换品牌色，直接覆盖 StarUI 令牌；包内组件规则位于 `@layer lkes.components`，未分层的声明优先级更高：

```css
:root {
  --star-primary: #4f46e5;
  --star-ring: #4f46e5;
}
.dark {
  --star-primary: #8b8cf0;
}
```

图表另有一组 `--star-chart-*`，默认值派生自 `--star-*`；需要单独调色时再覆盖它们，或用 `configureChartTheme`。

## 本地未发布版本

<Steps>
  <Step title="先产出 dist">在引擎仓库执行 `npm run build`；发布包只包含 `dist/`、`styles/` 与文档，源码目录不会进包。</Step>
  <Step title="打成 tarball">执行 `npm pack`，得到 `heikeson-md-engine-<版本>.tgz`。</Step>
  <Step title="在业务项目安装 tarball">执行 `npm install ../md-engine/heikeson-md-engine-<版本>.tgz @heikeson/starui`，路径按实际目录替换。</Step>
  <Step title="验证后再发布">用 `npm pack --dry-run` 核对清单；确认 React 与 StarUI 在业务项目里只有一份，避免双实例导致 hydration 报错。</Step>
</Steps>

也可以用 `npm install ../md-engine` 直接装目录，但 tarball 更能复现发布结果。`npm link` 会让 peer 更容易重复，调试时注意在宿主构建配置里对 `react`、`react-dom` 做去重。

## 接入自检

<Tabs>
  <Tab value="阅读页">一段 `<Callout>` 渲染出边框与语气色；不报错，且源码经 `roundtrip` 后逐字一致。</Tab>
  <Tab value="写作页">编辑器可输入、工具栏可用；源码与预览滚动同步。</Tab>
  <Tab value="图表页">`<Mermaid>` 在客户端变成 SVG，工具栏可缩放与导出。</Tab>
  <Tab value="换肤">切换 `.dark` 或材质包后，组件、编辑器与图表一起变化。</Tab>
</Tabs>

## 下一步

- **容器语法**：确认 11 个容器与通用 `div` 的写法。
- **样式与令牌**：查看完整令牌表、材质明暗限制与按组件引入清单。
- **对接契约**：需要稳定性边界时，以根目录的 `对接契约.md` 为准；内容语法与配置 API 都只增不改。
