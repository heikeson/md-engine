/**
 * @file Playground
 * @description 左编辑右预览，直接使用包的 `/editor` 入口。
 *   编辑器只在客户端挂载：服务端输出骨架，避免把 CodeMirror 打进首屏。
 *   分享链接把全文压进 `?s=`，可用于贴复现。
 * @created 2026-11-02 00:38
 * @updated 2026-11-09 11:40 预览按需加载图表入口，分屏内可切换 Mermaid 源码 / 图表视图
 * @updated 2026-12-15 17:52 接入 StarUI 材质切换与 --star-* 令牌覆盖，补充图表演示样例
 */

import {
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
  type CSSProperties,
  type ReactElement,
} from "react";
import { roundtrip, type RenderConfig } from "@heikeson/md-engine";
import {
  BUILTIN_STYLE_PACKS,
  StylePackProvider,
  ThemeProvider,
  type StarColorTokens,
  type StarSurface,
} from "@heikeson/starui/theme-provider";
import { CopyButton } from "../components/CodeBlock";
import { messagesOf } from "../i18n";
import { useLocalePath } from "../router";

/** 懒加载编辑器：不进首屏 chunk */
const MarkdownEditor = lazy(() =>
  import("@heikeson/md-engine/editor").then((mod) => ({ default: mod.MarkdownEditor })),
);

/** 样例库 */
const SAMPLES = [
  {
    id: "overview",
    name: "组件总览",
    body: [
      "# 组件总览",
      "",
      "<Callout type=\"tip\" title=\"开始写\">",
      "左边改，右边立刻生效。试一试把 `type` 改成 `warning`。",
      "</Callout>",
      "",
      "<Tabs>",
      '<Tab value="写法">容器顶格书写，子项可同行。</Tab>',
      '<Tab value="约束">属性只接受字符串与裸布尔。</Tab>',
      "</Tabs>",
      "",
      "<Steps>",
      '<Step title="写内容">纯 Markdown。</Step>',
      '<Step title="存内容">逐字不变。</Step>',
      "</Steps>",
      "",
    ].join("\n"),
  },
  {
    id: "material",
    name: "材质与令牌",
    body: [
      "# 材质与令牌",
      "",
      '<Callout type="tip" title="宿主令牌">',
      "切换上方材质与令牌覆盖，下面的组件、编辑器外壳和图表会一起变化。",
      "</Callout>",
      "",
      "<Tabs>",
      '<Tab value="组件">Callout、Tabs、Columns 都读取 `--star-*`。</Tab>',
      '<Tab value="图表">Mermaid 工具栏与序列色来自 `--star-chart-*`。</Tab>',
      "</Tabs>",
      "",
      "<Columns>",
      '<Column width="1">左列：引擎组件。</Column>',
      '<Column width="1">右列：同一套令牌。</Column>',
      "</Columns>",
      "",
      '<Mermaid title="令牌继承" height="260">',
      "graph LR",
      "  A[StarUI 令牌] --> B[引擎组件]",
      "  A --> C[Mermaid 图表]",
      "  A --> D[编辑器外壳]",
      "</Mermaid>",
      "",
    ].join("\n"),
  },
  {
    id: "docs",
    name: "技术文档片段",
    body: [
      "# 接入说明",
      "",
      "在客户端组件里合并覆写表，图表才会变成可交互的：",
      "",
      "```tsx",
      'import { MarkdownRenderer, mdxComponents } from "@heikeson/md-engine";',
      'import { mermaidComponents } from "@heikeson/md-engine/mermaid";',
      "",
      "const components = { ...mdxComponents, ...mermaidComponents };",
      "```",
      "",
      "<Callout type=\"warning\" title=\"键名要大写\">",
      "写成 `mermaid` 不会报错，只会静默停留在源码骨架。",
      "</Callout>",
      "",
    ].join("\n"),
  },
  {
    id: "layout",
    name: "布局与媒体",
    body: [
      "# 布局与媒体",
      "",
      "<Columns>",
      '<Column width="2">宽列：正文照常按 Markdown 解析。</Column>',
      '<Column width="1">窄列：窄屏自动堆叠。</Column>',
      "</Columns>",
      "",
      "<Timeline>",
      '<TimelineItem date="2026-11" title="新增容器">Columns / Timeline / Video</TimelineItem>',
      '<TimelineItem date="2026-11" title="尺寸写法" type="tip">width 支持 60% / 1/3 / auto。</TimelineItem>',
      "</Timeline>",
      "",
      '<Image src="/favicon.svg" alt="站点图标" caption="width 写 1/2，靠右；zoom 可放大" width="1/2" align="right" zoom />',
      "",
    ].join("\n"),
  },
  {
    id: "edge",
    name: "容错演示",
    body: [
      "# 容错",
      "",
      "下面这个容器没有闭合，引擎不会吞掉后面的内容：",
      "",
      "<Callout type=\"note\" title=\"未闭合\">",
      "这段之后的内容照常渲染。",
      "",
      "结尾段落依然在。",
      "",
    ].join("\n"),
  },
] as const;

/** 英文样例库（与中文样例一一对应，内容为英文） */
const SAMPLES_EN = [
  {
    id: "overview",
    name: "Overview",
    body: [
      "# Overview",
      "",
      '<Callout type="tip" title="Start editing">',
      "Edit on the left and the preview updates immediately. Try changing `type` to `warning`.",
      "</Callout>",
      "",
      "<Tabs>",
      '<Tab value="Syntax">Containers start at column zero; children may share a line.</Tab>',
      '<Tab value="Rules">Attributes accept strings and bare booleans only.</Tab>',
      "</Tabs>",
      "",
      "<Steps>",
      '<Step title="Write">Plain Markdown.</Step>',
      '<Step title="Store">Byte-for-byte identical.</Step>',
      "</Steps>",
      "",
    ].join("\n"),
  },
  {
    id: "material",
    name: "Materials and tokens",
    body: [
      "# Materials and tokens",
      "",
      '<Callout type="tip" title="Host tokens">',
      "Switch the material or token override above: components, the editor shell and the diagram all follow.",
      "</Callout>",
      "",
      "<Tabs>",
      '<Tab value="Components">Callout, Tabs and Columns read `--star-*`.</Tab>',
      '<Tab value="Diagram">The Mermaid toolbar and series colours come from `--star-chart-*`.</Tab>',
      "</Tabs>",
      "",
      "<Columns>",
      '<Column width="1">Left: engine components.</Column>',
      '<Column width="1">Right: the same tokens.</Column>',
      "</Columns>",
      "",
      '<Mermaid title="Token inheritance" height="260">',
      "graph LR",
      "  A[StarUI tokens] --> B[Engine components]",
      "  A --> C[Mermaid diagram]",
      "  A --> D[Editor shell]",
      "</Mermaid>",
      "",
    ].join("\n"),
  },
  {
    id: "docs",
    name: "Documentation snippet",
    body: [
      "# Integration note",
      "",
      "Merge the override map inside a client component so diagrams become interactive:",
      "",
      "```tsx",
      'import { MarkdownRenderer, mdxComponents } from "@heikeson/md-engine";',
      'import { mermaidComponents } from "@heikeson/md-engine/mermaid";',
      "",
      "const components = { ...mdxComponents, ...mermaidComponents };",
      "```",
      "",
      '<Callout type="warning" title="Key names are case sensitive">',
      "Writing `mermaid` does not throw; the diagram silently stays in its source skeleton.",
      "</Callout>",
      "",
    ].join("\n"),
  },
  {
    id: "layout",
    name: "Layout and media",
    body: [
      "# Layout and media",
      "",
      "<Columns>",
      '<Column width="2">Wide column: the body is still Markdown.</Column>',
      '<Column width="1">Narrow column: stacks on small screens.</Column>',
      "</Columns>",
      "",
      "<Timeline>",
      '<TimelineItem date="2026-11" title="New containers">Columns / Timeline / Video</TimelineItem>',
      '<TimelineItem date="2026-11" title="Sizing" type="tip">width accepts 60% / 1/3 / auto.</TimelineItem>',
      "</Timeline>",
      "",
      '<Image src="/favicon.svg" alt="Site icon" caption="width 1/2, aligned right; zoom enlarges" width="1/2" align="right" zoom />',
      "",
    ].join("\n"),
  },
  {
    id: "edge",
    name: "Fault tolerance",
    body: [
      "# Fault tolerance",
      "",
      "This container is never closed, and the engine does not swallow what follows:",
      "",
      '<Callout type="note" title="Unclosed">',
      "Everything after this still renders.",
      "",
      "The closing paragraph survives.",
      "",
    ].join("\n"),
  },
] as const;

/** 材质选项：复用 StarUI 内置包，tone 决定是否需要强制明暗 */
const MATERIALS = BUILTIN_STYLE_PACKS.map((pack) => ({
  id: pack.id as StarSurface,
  label: pack.labelEn ?? pack.label,
  tone: pack.tone ?? "both",
}));

/** 强制明暗时补齐基础令牌：避免亮色材质继承暗色站点外壳的底色与文字色 */
const LIGHT_SCOPE_TOKENS: StarColorTokens = {
  bg: "#ffffff",
  surface: "#ffffff",
  "surface-2": "#f4f4f5",
  "surface-3": "#f0f0f3",
  fg: "#141417",
  "fg-2": "#4c4c55",
  "fg-3": "#85858e",
  border: "#e6e6ea",
  "border-strong": "#d3d3da",
};

/** 与 LIGHT_SCOPE_TOKENS 对应的暗色基础令牌 */
const DARK_SCOPE_TOKENS: StarColorTokens = {
  bg: "#0a0b0c",
  surface: "#121416",
  "surface-2": "#17191c",
  "surface-3": "#1d2124",
  fg: "#ededf0",
  "fg-2": "#a8a8b2",
  "fg-3": "#7a7a84",
  border: "#232629",
  "border-strong": "#35393f",
};

/** 令牌覆盖演示值：亮暗各一套，只作用在预览作用域 */
const TOKEN_OVERRIDES: Readonly<{ light: StarColorTokens; dark: StarColorTokens }> = {
  light: {
    primary: "#c2410c",
    "primary-hover": "#9a3412",
    "primary-soft": "#ffedd5",
    ring: "rgb(194 65 12 / 0.35)",
    "surface-2": "#fff7ed",
  },
  dark: {
    primary: "#fbbf24",
    "primary-hover": "#fcd34d",
    "primary-soft": "#3b2f12",
    ring: "rgb(251 191 36 / 0.35)",
    "surface-2": "#1c1917",
  },
};

/** 视图 */
type View = "split" | "source" | "preview";

/** UTF-8 → base64（分块，避免长内容爆栈） */
function encode(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

/** base64 → UTF-8 */
function decode(value: string): string {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

/**
 * Playground 主体
 * @returns 编辑器页
 */
export function Playground(): ReactElement {
  const { locale } = useLocalePath();
  const messages = messagesOf(locale);
  // 两套样例的字面量类型不同，显式收窄成同一结构，避免 map / find 的联合类型不可调用
  const sampleList: ReadonlyArray<{ id: string; name: string; body: string }> =
    locale === "zh-CN" ? SAMPLES : SAMPLES_EN;
  const [mounted, setMounted] = useState(false);
  const [sampleId, setSampleId] = useState<string>(sampleList[0].id);
  const [view, setView] = useState<View>("split");
  const [value, setValue] = useState<string>(sampleList[0].body);
  const [notice, setNotice] = useState("");
  /** 预览用组件覆写：图表入口按需加载，加载前由引擎渲染源码骨架 */
  const [chartComponents, setChartComponents] = useState<RenderConfig["components"]>();
  /** StarUI 材质与令牌覆盖：只影响预览作用域，不改站点外壳 */
  const [surface, setSurface] = useState<StarSurface>("plain");
  const [tokenOverride, setTokenOverride] = useState(false);
  /** 站点当前明暗：为同时支持亮暗的材质挑选对应覆盖值 */
  const [siteDark, setSiteDark] = useState(false);
  /** 明暗专属材质需要强制作用域，避免把 only-dark / only-light 放到相反模式里 */
  const currentMaterial = MATERIALS.find((item) => item.id === surface) ?? MATERIALS[0];
  const forcedScheme =
    currentMaterial.tone === "dark"
      ? "dark"
      : currentMaterial.tone === "light"
        ? "light"
        : undefined;
  /** 强制明暗时补基础色；开启覆盖时再叠上演示色 */
  const lightTokens =
    forcedScheme === "light" || tokenOverride
      ? { ...LIGHT_SCOPE_TOKENS, ...(tokenOverride ? TOKEN_OVERRIDES.light : {}) }
      : undefined;
  const darkTokens =
    forcedScheme === "dark" || tokenOverride
      ? { ...DARK_SCOPE_TOKENS, ...(tokenOverride ? TOKEN_OVERRIDES.dark : {}) }
      : undefined;
  /** 材质包令牌会压过 ThemeProvider 传值，覆盖开关用内联变量确保可见 */
  const overrideTokens =
    (forcedScheme ?? (siteDark ? "dark" : "light")) === "dark"
      ? TOKEN_OVERRIDES.dark
      : TOKEN_OVERRIDES.light;
  const overrideStyle = tokenOverride
    ? ({
        "--star-primary": overrideTokens.primary,
        "--star-primary-hover": overrideTokens["primary-hover"],
        "--star-primary-soft": overrideTokens["primary-soft"],
        "--star-ring": overrideTokens.ring,
        "--star-surface-2": overrideTokens["surface-2"],
      } as CSSProperties)
    : undefined;

  // 放在客户端：图表入口不进首屏 chunk；未装 mermaid / dompurify 时保持骨架
  useEffect(() => {
    let alive = true;
    void import("@heikeson/md-engine/mermaid")
      .then((mod) => {
        if (!alive) return;
        // 覆写表按 tagName 查表，props 由引擎按容器属性透传，这里只做一次类型适配
        setChartComponents({
          Mermaid: mod.mermaidComponents.Mermaid as ComponentType<Record<string, unknown>>,
        });
      })
      .catch(() => {
        /* mermaid / dompurify 未安装：保持引擎默认的源码骨架 */
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const shared = new URLSearchParams(window.location.search).get("s");
    if (shared) {
      try {
        setValue(decode(shared));
        setSampleId("shared");
      } catch {
        setNotice(messages.pgBadLink);
      }
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const sync = (): void => setSiteDark(root.classList.contains("dark"));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const intact = useMemo(() => {
    try {
      return roundtrip(value) === value;
    } catch {
      return false;
    }
  }, [value]);

  /** 切换样例 */
  const pickSample = (id: string): void => {
    const sample = sampleList.find((item) => item.id === id);
    if (!sample) return;
    setSampleId(sample.id);
    setValue(sample.body);
    setNotice("");
  };

  /**
   * 把当前内容写进地址栏
   * @description 路径取 `window.location.pathname`：英文站是 `/en/playground`，
   *   写死 `/playground` 会把分享链接指回中文站。
   */
  const share = (): void => {
    const path = window.location.pathname;
    const url = `${window.location.origin}${path}?s=${encode(value)}`;
    window.history.replaceState({}, "", `${path}?s=${encode(value)}`);
    navigator.clipboard
      .writeText(url)
      .then(() => setNotice(messages.pgSharedNotice))
      .catch(() => setNotice(messages.pgCopyFail));
  };

  return (
    <main className="playground">
      <div className="pg-bar">
        <div className="pg-group">
          <span className="pg-label">{messages.pgSamples}</span>
          <select
            className="pg-select"
            value={sampleId}
            onChange={(event) => pickSample(event.target.value)}
            aria-label={messages.pgPickSample}
          >
            {sampleList.map((sample) => (
              <option key={sample.id} value={sample.id}>
                {sample.name}
              </option>
            ))}
            {sampleId === "shared" ? <option value="shared">{messages.pgShared}</option> : null}
          </select>
        </div>

        <div className="pg-group pg-material-group">
          <span className="pg-label">{messages.pgMaterial}</span>
          <select
            className="pg-select pg-material-select"
            value={surface}
            onChange={(event) => setSurface(event.target.value as StarSurface)}
            aria-label={messages.pgPickMaterial}
            title={messages.pgMaterialHint}
          >
            {MATERIALS.map((material) => (
              <option key={material.id} value={material.id}>
                {material.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            className={`pg-token-toggle${tokenOverride ? " is-active" : ""}`}
            aria-pressed={tokenOverride}
            title={messages.pgMaterialHint}
            onClick={() => setTokenOverride((current) => !current)}
          >
            {tokenOverride ? messages.pgTokenRestore : messages.pgTokenOverride}
          </button>
        </div>

        <div className="pg-group pg-views" role="group" aria-label={messages.pgViews}>
          {(["split", "source", "preview"] as const).map((item) => (
            <button
              key={item}
              type="button"
              className={`pg-view${view === item ? " is-active" : ""}`}
              onClick={() => setView(item)}
            >
              {item === "split"
                ? messages.pgSplit
                : item === "source"
                  ? messages.pgSource
                  : messages.pgPreview}
            </button>
          ))}
        </div>

        <div className="pg-group pg-actions">
          <span className={`pg-status${intact ? " is-ok" : " is-warn"}`}>
            {intact ? messages.pgRoundtripOk : messages.pgRoundtripDiff}
          </span>
          <button type="button" className="btn btn-small" onClick={share}>
            {messages.pgShare}
          </button>
          <CopyButton code={value} label={messages.pgCopyAll} />
        </div>
      </div>

      {notice ? <div className="pg-notice">{notice}</div> : null}

      <StylePackProvider packs={BUILTIN_STYLE_PACKS} inject={surface}>
        <ThemeProvider
          className="pg-stage pg-theme-scope"
          surface={surface}
          colorScheme={forcedScheme}
          tokens={lightTokens}
          darkTokens={darkTokens}
          style={overrideStyle}
        >
          {mounted ? (
            <div className="pg-editor">
              <Suspense fallback={<div className="pg-loading">{messages.pgLoading}</div>}>
                <MarkdownEditor
                  key={view}
                  value={value}
                  onChange={setValue}
                  view={view}
                  config={{
                    placeholder: messages.pgPlaceholder,
                    rendererConfig: { components: chartComponents },
                  }}
                />
              </Suspense>
            </div>
          ) : (
            <div className="pg-skeleton">
              <div className="pg-skeleton-pane">
                <span className="pg-skeleton-line" />
                <span className="pg-skeleton-line short" />
                <span className="pg-skeleton-line" />
              </div>
              <div className="pg-skeleton-pane">
                <span className="pg-skeleton-line" />
                <span className="pg-skeleton-line short" />
              </div>
              <p className="pg-skeleton-hint">{messages.pgSkeletonHint}</p>
            </div>
          )}
        </ThemeProvider>
      </StylePackProvider>
    </main>
  );
}
