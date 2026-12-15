/**
 * @file 首页数据
 * @description 演示用的 Markdown 与表格数据。文案原则：只陈述产品做了什么，
 *   不写「五分钟」「零成本」这类承诺，也不做对仗句——页面上每一句都能被代码验证。
 * @created 2026-11-02 00:24
 * @updated 2026-11-05 23:52 MDX 对照样例改为陈述示例本身；入口备注去掉「必选」
 * @updated 2026-12-15 17:52 安装命令补齐 StarUI peer；入口清单补齐样式分片
 */

/** 安装命令 */
export const INSTALL = "npm i @heikeson/md-engine @heikeson/starui";

/** Hero 里源码那一栏的内容 */
export const HERO_MD = [
  '<Callout type="tip" title="提示">',
  "  容器里的内容照样是 Markdown，可以写 `行内码`、写列表。",
  "</Callout>",
  "",
  "<Tabs>",
  '  <Tab value="npm">npm i @heikeson/md-engine @heikeson/starui</Tab>',
  '  <Tab value="pnpm">pnpm add @heikeson/md-engine @heikeson/starui</Tab>',
  "</Tabs>",
].join("\n");

/** 容器清单：表格的每一行 */
export const ROWS = [
  { tag: "Callout", attrs: "type · title · icon", items: "—", note: "提示块，type 有 7 种" },
  { tag: "Tabs", attrs: "—", items: "Tab", note: "选项卡，value 是标签文案" },
  { tag: "Steps", attrs: "—", items: "Step", note: "分步说明，title 是步骤名" },
  { tag: "Cards", attrs: "—", items: "Card", note: "卡片组，子项可自闭合" },
  { tag: "Accordion", attrs: "—", items: "AccItem", note: "折叠面板，type 控默认开合" },
  { tag: "Files", attrs: "—", items: "Folder / File", note: "文件树，图标按扩展名匹配" },
  { tag: "TypeTable", attrs: "—", items: "TypeItem", note: "属性表" },
  { tag: "Columns", attrs: "—", items: "Column", note: "多列布局，width 分比例或固定宽度" },
  { tag: "Timeline", attrs: "—", items: "TimelineItem", note: "时间线，date / title / type" },
  { tag: "Video", attrs: "src · poster · caption · width", items: "—", note: "自闭合媒体块，宽度写法同 Image" },
  { tag: "Image", attrs: "src · alt · align · width · caption · zoom", items: "—", note: "width 支持占比 / 像素 / auto，zoom 可放大" },
  { tag: "Mermaid", attrs: "title · height", items: "—", note: "容器体是原始文本" },
  { tag: "div", attrs: "class · id", items: "—", note: "通用分块，属性透传到 DOM" },
] as const;

/** 包结构演示：用 Files 渲染自己 */
export const PACK_MD = [
  "<Files>",
  '  <Folder name="dist" defaultOpen>',
  '    <File name="index.js" />',
  '    <File name="components/index.js" />',
  '    <File name="editor/index.js" />',
  '    <File name="mermaid/index.js" />',
  '    <File name="styles.css" />',
  "  </Folder>",
  "</Files>",
].join("\n");

/** 入口清单（顺序与 package.json exports 一致） */
export const ENTRIES = [
  { path: ".", desc: "解析、渲染、序列化、格式化", note: "阅读页" },
  { path: "./editor", desc: "MarkdownEditor，含 CodeMirror 与滚动同步", note: "后台写作" },
  { path: "./components", desc: "组件映射表，做单组件覆盖时取", note: "自定义" },
  { path: "./mermaid", desc: "交互式图表：缩放、源码切换、导出", note: "需要图表" },
  { path: "./styles.css", desc: "打包好的原生 CSS，引入一次就够", note: "样式" },
  { path: "./styles/*", desc: "按组件拆分的样式分片", note: "按需引入" },
] as const;

/** MDX 写法 */
export const MDX_SAMPLE = [
  'import { Callout } from "@/ui";',
  "",
  "export default function Page() {",
  "  return (",
  '    <Callout type="tip" title="提示">',
  "      正文是 JSX：属性、表达式与导入都写在这里。",
  "    </Callout>",
  "  );",
  "}",
].join("\n");

/** 这里的写法 */
export const MD_SAMPLE = [
  '<Callout type="tip" title="提示">',
  "  内容为纯文本，存入数据库即为原始字符串。",
  "</Callout>",
].join("\n");

// —— 英文站数据（与中文结构一一对应，便于同版式复用） ——

/** 英文 Hero 源码栏 */
export const HERO_MD_EN = [
  '<Callout type="tip" title="Tip">',
  "  Content inside containers is still Markdown: use `inline code` or lists.",
  "</Callout>",
  "",
  "<Tabs>",
  '  <Tab value="npm">npm i @heikeson/md-engine @heikeson/starui</Tab>',
  '  <Tab value="pnpm">pnpm add @heikeson/md-engine @heikeson/starui</Tab>',
  "</Tabs>",
].join("\n");

/** 英文容器清单 */
export const ROWS_EN = [
  { tag: "Callout", attrs: "type · title · icon", items: "—", note: "Callout block, 7 types" },
  { tag: "Tabs", attrs: "—", items: "Tab", note: "Tabs, value is the label" },
  { tag: "Steps", attrs: "—", items: "Step", note: "Numbered steps, title is the name" },
  { tag: "Cards", attrs: "—", items: "Card", note: "Card grid, children may self-close" },
  { tag: "Accordion", attrs: "—", items: "AccItem", note: "Collapsible panels, type sets the default" },
  { tag: "Files", attrs: "—", items: "Folder / File", note: "File tree, icons matched by extension" },
  { tag: "TypeTable", attrs: "—", items: "TypeItem", note: "Property table" },
  { tag: "Columns", attrs: "—", items: "Column", note: "Multi-column layout; width splits by ratio or fixes a size" },
  { tag: "Timeline", attrs: "—", items: "TimelineItem", note: "Timeline with date / title / type" },
  { tag: "Video", attrs: "src · poster · caption · width", items: "—", note: "Self-closing media, width matches Image" },
  { tag: "Image", attrs: "src · alt · align · width · caption · zoom", items: "—", note: "width takes percentage / pixels / auto; zoom enlarges" },
  { tag: "Mermaid", attrs: "title · height", items: "—", note: "Container body is raw text" },
  { tag: "div", attrs: "class · id", items: "—", note: "Generic block, attributes pass through to DOM" },
] as const;

/** 英文 MDX 对照 */
export const MDX_SAMPLE_EN = [
  'import { Callout } from "@/ui";',
  "",
  "export default function Page() {",
  "  return (",
  '    <Callout type="tip" title="Tip">',
  "      The prose is JSX: attributes, expressions and imports live here.",
  "    </Callout>",
  "  );",
  "}",
].join("\n");

/** 英文纯文本对照 */
export const MD_SAMPLE_EN = [
  '<Callout type="tip" title="Tip">',
  "  Content is plain text; the database stores the original string.",
  "</Callout>",
].join("\n");

/** 英文入口说明 */
export const ENTRIES_EN = [
  { path: ".", desc: "Parse, render, serialize, format", note: "Reading pages" },
  { path: "./editor", desc: "MarkdownEditor with CodeMirror and scroll sync", note: "Authoring" },
  { path: "./components", desc: "Component map, for single-component overrides", note: "Custom UI" },
  { path: "./mermaid", desc: "Interactive diagrams: zoom, source view, export", note: "With diagrams" },
  { path: "./styles.css", desc: "Prebuilt plain CSS, import once", note: "Styles" },
  { path: "./styles/*", desc: "Per-component CSS slices", note: "On demand" },
] as const;
