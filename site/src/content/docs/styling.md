# 样式与令牌

`@heikeson/md-engine/styles.css` 是 `styles/index.css` 打包后的单文件，内容全是原生 CSS：没有 `@apply`，不依赖 Tailwind。组件 UI 基于 `@heikeson/starui`，包内已汇总其 `styles.standalone.css`（预编译工具类，宿主无需安装 Tailwind）；配色、圆角、字体与阴影**直接使用 StarUI 的 `--star-*` 令牌**，不再保留 `--lkes-*` 或做令牌映射。

## StarUI 令牌

令牌默认值由 StarUI 提供：亮色在 `:root`，暗色在 `.dark` 与 `[data-theme="dark"]` 祖先作用域。引擎组件读取的常用令牌：

| 分类 | 令牌 | 用途 |
|---|---|---|
| 面与文字 | `--star-bg` / `--star-surface` / `--star-surface-2` / `--star-surface-3` | 页面底、卡片面、浅底块（表头 / 代码 / 行悬停） |
| 文字层次 | `--star-fg` / `--star-fg-2` / `--star-fg-3` | 正文、次要文字、弱化文字 |
| 线与强调 | `--star-border` / `--star-border-strong` / `--star-primary` / `--star-primary-hover` / `--star-primary-fg` / `--star-primary-soft` / `--star-ring` | 描边、强调（选中下划线 / 展开条 / 卡片悬停）、焦点环 |
| 语义色 | `--star-danger` / `--star-success` / `--star-warning` / `--star-info`（及各自 `-soft` / `-hover` / `-fg` / `-ring`） | Callout 语气、Timeline 标记、图表序列色 |
| 形状与字体 | `--star-radius-xs/sm/md/lg` / `--star-overlay` / `--star-font-sans` / `--star-font-mono` / `--star-shadow-*` | 圆角、遮罩、字体栈、阴影 |

组件里的 `var(--star-*)` 在元素上解析，祖先加上 `.dark` 或 `[data-theme="dark"]` 后，Callout、Tabs、Steps、Cards、Accordion、Files、TypeTable、Image、编辑器同时切换。

<Callout type="tip" title="宿主只要加一个类">
  给 `<html>` 或任意祖先加 `dark`（或 `data-theme="dark"`），StarUI 默认暗色令牌生效，不需要传配置、不需要额外引入暗色样式。
</Callout>

## 材质包（StarUI）

引擎的渲染器与编辑器默认注册 `plain` 材质（根节点输出 `data-star-surface="plain"`），无需任何配置即可使用。其他材质由宿主通过 StarUI 注册：用 `StylePackProvider` 挂载材质包，再用 `ThemeProvider surface="..."` 指定当前材质；引擎检测到外层材质上下文后会自动跟随，**不需要给引擎传额外配置**。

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

<Callout type="warning" title="部分材质只支持亮色或只支持暗色">
  材质包的 `tone` 决定它支持的明暗模式：**`tech`（科技）与 `macos`（macOS 毛玻璃）仅支持暗色**；**`vintage`（复古怀旧）、`geometric`（几何大胆）、`comic`（漫画）、`cel`（赛璐璐）、`clay`（粘土拟态）仅支持亮色**。请把仅暗色材质放在暗色环境（祖先带 `.dark`，或 `ThemeProvider` 传 `colorScheme="dark"`），仅亮色材质放在亮色环境（不要置于 `.dark` 下）；在相反的明暗模式下强行使用会出现对比度不足、配色与材质设计不符的问题。
</Callout>

| 材质 | id | 明暗支持 |
|---|---|---|
| 素面 | `plain` | 亮 / 暗 |
| 手绘涂鸦 | `sketch` | 亮 / 暗 |
| 科技 | `tech` | **仅暗色** |
| 像素艺术 | `pixel` | 亮 / 暗 |
| 新野兽派 | `brutal` | 亮 / 暗 |
| 新拟物 | `neumorphic` | 亮 / 暗 |
| 自然有机 | `organic` | 亮 / 暗 |
| 复古怀旧 | `vintage` | **仅亮色** |
| 几何大胆 | `geometric` | **仅亮色** |
| 漫画 | `comic` | **仅亮色** |
| 赛璐璐 | `cel` | **仅亮色** |
| 粘土拟态 | `clay` | **仅亮色** |
| Notion | `notion` | 亮 / 暗 |
| 液态玻璃 | `liquid-glass` | 亮 / 暗 |
| macOS 毛玻璃 | `macos` | **仅暗色** |

仅暗色材质示例（用 `colorScheme="dark"` 让材质作用域进入暗色）：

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

材质包会通过 `--star-*` 令牌与 `data-star-*` 钩子同时作用于引擎内置组件（Callout、Tabs、Accordion、Cards、Files、TypeTable、Image、Timeline、Steps）、Mermaid 工具栏与编辑器外壳；换肤请直接覆盖 StarUI 的 `--star-*` 令牌（建议写在 `:root` 或 `.dark`）。

## 作用域

| 样式分片 | 选择器前缀 | 是否要求 `prose-site` |
|---|---|---|
| `callout` / `tabs` / `steps` / `cards` / `accordion` / `files` / `type-table` / `image` | `.prose-site …` | 要求 |
| `mermaid` | `.lkes-mermaid …` | 不要求 |
| `editor` | `.md-editor …` | 不要求 |

`MarkdownRenderer` 的外层是 `<div className={className}>`，所以 `className="prose-site"` 加在它上面即可。不给这个类时，组件本身仍由 StarUI 预编译样式兜底，但引擎的布局 / 间距与宿主覆写钩子（如 `.callout`、`.card`、`.type-table`、`.lkes-mermaid`、`.md-editor`）不会生效。

## 覆盖

在普通样式（不写 `@layer`）里重新声明 StarUI 的同名令牌即可。包内组件规则位于 `@layer lkes.components`，未分层的声明优先级更高，所以不需要争引入顺序。

```css
/* 品牌色 */
:root {
  --star-primary: #4f46e5;
  --star-ring: #4f46e5;
}

.dark {
  --star-primary: #8b8cf0;
  --star-ring: #8b8cf0;
}
```

写在正文容器上就只影响那一块。

<Callout type="important" title="未分层的元素重置会盖掉组件样式">
  宿主的 `button { border: 0 }`、`* { margin: 0 }` 这类未分层规则同样优先于 `@layer lkes.components`。
  出现「某个按钮没边框」时先查宿主自己的元素重置，而不是加 `!important`。
</Callout>

`Callout` 基于 StarUI Alert 实现：`note` / `info` 用 `info` 语气，`tip` 用 `success`，`important` / `warning` 用 `warning`，`caution` / `danger` 用 `danger`（fumadocs 别名 `warn` / `error` / `success` / `idea` 映射到既有语气）。底纹与文字由对应 `--star-*` 语义色派生，亮暗与材质包共用一套规则；要换某一类的颜色，覆盖 `--star-info` / `--star-success` / `--star-warning` / `--star-danger` 即可。

## 按组件引入

不想要整包样式时，只取需要的分片：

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

- `index.css` 汇总各分片（`tokens.css` 同时引入 StarUI 预编译样式与静态 `plain` 材质）。
- `tokens.css` 必须排在组件分片之前，否则组件里的 `var(--star-*)` 拿不到令牌（会退到兜底色）。
- `engine.css` 是旧路径的转发入口，内容只有 `@import "./index.css";`。

## Mermaid 的配色随材质令牌派生

图表用一组 `--star-chart-*`（`bg` / `fg` / `node` / `node-border` / `line` / `series-1` … `series-6`），定义在 `.lkes-mermaid` 上。其默认值派生自 StarUI 的 `--star-*`，因此会随宿主切换材质包一起变化；仍可在任意作用域覆盖 `--star-chart-*`，或用 `configureChartTheme`（见 **编辑器与图表**）。

## 三条硬约束

<Accordion>
  <AccItem title="语法只增不改" type="open">已发布组件的名字、属性名与语义只新增，不修改。存量内容不需要迁移。</AccItem>
  <AccItem title="配置只增不改" type="close">新增配置项必须带默认值，且不改变既有行为。</AccItem>
  <AccItem title="样式随包走" type="close">类名由包提供，使用方只覆盖变量，不改类名。</AccItem>
</Accordion>

违反任一条即破坏存量内容：这个项目不做内容迁移。
