/**
 * @file 渲染器（SSR 安全）
 * @description 一条 unified 管线：remark-parse（挂尖括号扩展）→ gfm / math → mdast-to-hast
 *   （自定义 jsxBlock handler）→ slug / katex → React 元素。渲染与解析共用同一套扩展，
 *   保证"能解析的就能渲染"。
 * @created 2026-10-24 20:24
 * @updated 2026-11-18 10:40 四个自带 rehype 插件合并为 rehype-postprocess 单次遍历；新增内部入口 MarkdownTreeRenderer
 */

import { useMemo, type ComponentType, type ReactElement, type ReactNode } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { unified, type PluggableList } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeSlug from "rehype-slug";
import rehypeKatex from "rehype-katex";
import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import type { Element, Properties, Root as HastRoot } from "hast";
import type { State as HastState } from "mdast-util-to-hast";
import type { Root } from "mdast";
import { mdxComponents } from "./components";
import { REMARK_PARSE_PLUGINS, REMARK_TRANSFORMS, applySourceTransforms } from "./pipeline";
import type { JsxBlock } from "./syntax/jsx-mdast";
import { rehypePostprocess } from "./rehype-postprocess";
import { MdEngineProvider, type UITextPatch } from "./internal/text";
import { MdDefaultTheme } from "./internal/theme";
import { useShallowStable } from "./internal/use-shallow-stable";

/** 宿主可覆盖的组件类型 */
type AnyComponent = ComponentType<Record<string, unknown>>;

/** 渲染配置（只增不改，新增项必须有默认值） */
export interface RenderConfig {
  /** 单组件覆盖逃生舱；未覆盖的继续用包内默认实现 */
  components?: Partial<Record<string, AnyComponent>>;
  /** 宿主自定义 rehype 插件（须为同步插件，保证 SSR 安全） */
  rehypePlugins?: PluggableList;
  /** 宿主自定义 remark 插件（在 mdast → hast 之前执行） */
  remarkPlugins?: PluggableList;
  /**
   * 是否在块级元素上输出 `data-src-start`（源码起始 offset）
   * @default false
   * @description 仅供编辑器分屏做内容对齐的滚动同步；前台文章保持关闭以省体积
   */
  sourcePositions?: boolean;
  /**
   * UI 文案覆写（逐键浅合并，未给的键继承 locale 语言包）
   * @description 只影响包内固定文案（aria-label、图表工具栏等），不碰正文内容
   * @deprecated 语义已由 `messages` 承接；两者同时给出时 `messages` 优先
   */
  text?: UITextPatch;
  /** 文案逐键覆写（优先于 `text` 与内置语言包） */
  messages?: UITextPatch;
  /**
   * 语言标识（BCP-47）
   * @description 不给时继承外层 `MdEngineProvider`；再退到 zh-CN。库内不做任何环境探测，
   *   服务端与客户端必须拿到同一个值，否则会产生 hydration mismatch。
   */
  locale?: string;
  /** 目标语言未内置时的回退语言（默认 zh-CN） */
  fallbackLocale?: string;
}

/** 渲染器参数 */
export interface MarkdownRendererProps {
  content: string;
  className?: string;
  config?: RenderConfig;
}

/**
 * jsxBlock 节点 → hast 元素
 * @description tagName 直接用组件名（大小写敏感），attributes 原样转 properties，
 *   子节点交给 state.all 递归处理
 * @param state mdast-to-hast 状态
 * @param node 尖括号块节点
 * @returns hast 元素
 */
function jsxBlockToHast(state: HastState, node: JsxBlock): Element {
  // 超限降级：按源码块展示（不进组件），与块索引的 source(depth-exceeded) 口径一致
  if (node.data?.degraded && typeof node.data.degradedText === "string") {
    return {
      type: "element",
      tagName: "pre",
      properties: { className: ["md-degraded"] },
      children: [
        {
          type: "element",
          tagName: "code",
          properties: {},
          children: [{ type: "text", value: node.data.degradedText }],
        },
      ],
    };
  }

  const properties: Properties = {};
  for (const [key, value] of Object.entries(node.attributes ?? {})) {
    properties[key] = value;
  }
  // rawBody 容器（Mermaid）：源码以 props 交给组件，不落 DOM 属性——
  // 源码里的 `<`、`&` 若变成 HTML 属性会被解析/转义，且会撑大首屏标记
  if (typeof node.data?.rawBody === "string") {
    properties.raw = node.data.rawBody;
    properties.code = node.data.rawBody;
    if (node.data.mermaidTooLarge) properties.tooLarge = true;
  }
  return {
    type: "element",
    tagName: node.name,
    properties,
    children: state.all(node),
  };
}

/**
 * 装配管线
 * @param extraRemark 宿主额外 remark 插件（可选）
 * @param extraRehype 宿主额外 rehype 插件（可选）
 * @returns unified 处理器
 */
function createProcessor(
  extraRemark?: PluggableList,
  extraRehype?: PluggableList,
  sourcePositions?: boolean,
) {
  return unified()
    .use(remarkParse)
    // 与 parse() 共用同一组扩展与 mdast 后处理（pipeline.ts）：
    // 行内子项收拢、白名单外 HTML 转文本、GFM / 数学 / 尖括号扩展都在那里声明，
    // 避免两处各写一遍后逐步漂移（渲染侧丢标签就是这么来的）
    .use(REMARK_PARSE_PLUGINS)
    .use(REMARK_TRANSFORMS)
    .use(extraRemark ?? [])
    .use(remarkRehype, { handlers: { jsxBlock: jsxBlockToHast as never } })
    // 紧跟 remark-rehype：此刻所有节点的 URL 属性都在、hast 节点还带 mdast 的 position，
    // 一次遍历即可完成 URL 清洗、锚点还原、位置透传与代码元信息（次序见 rehype-postprocess）。
    // 合并的意义：原先四个插件各走一遍整树，长文每次渲染多付三次遍历。
    .use(rehypePostprocess, { sourcePositions: sourcePositions === true })
    .use(rehypeSlug)
    .use(extraRehype ?? [])
    .use(rehypeKatex);
}

/** 处理器类型（含解析/编译泛型，不能用 unified 的默认 `Processor`） */
type RenderProcessor = ReturnType<typeof createProcessor>;

/** 处理器形态：只有 `sourcePositions` 开/关两种 */
type ProcessorVariant = "default" | "source-positions";

/** 空插件列表的占位引用：WeakMap 的键必须是非空对象 */
const NO_PLUGINS: PluggableList = [];

/** 无宿主插件时的处理器缓存 */
const baseProcessorCache = new Map<ProcessorVariant, RenderProcessor>();

/**
 * 宿主插件组合的处理器缓存
 * @description 外层按 remark 插件数组引用、内层按 rehype 插件数组引用分桶：
 *   数组引用相同即视为同一组插件，可复用同一条管线（含各插件的 attach 结果）。
 *   宿主若原地修改数组内容而不换引用，缓存不会失效——请把插件数组当成不可变值。
 */
const hostProcessorCache = new WeakMap<
  PluggableList,
  WeakMap<PluggableList, Map<ProcessorVariant, RenderProcessor>>
>();

/**
 * 取处理器（有缓存则复用）
 * @param extraRemark 宿主额外 remark 插件
 * @param extraRehype 宿主额外 rehype 插件
 * @param sourcePositions 是否输出源码 offset
 * @returns unified 处理器
 * @description 列表页一次渲染 N 篇内容时不再各建一条 unified 管线；
 *   宿主插件数组经 `useShallowStable` 稳定后同样能命中缓存（内容同则引用同）。
 */
function getProcessor(
  extraRemark?: PluggableList,
  extraRehype?: PluggableList,
  sourcePositions?: boolean,
): RenderProcessor {
  const remarkKey = extraRemark ?? NO_PLUGINS;
  const rehypeKey = extraRehype ?? NO_PLUGINS;
  const variant: ProcessorVariant = sourcePositions ? "source-positions" : "default";

  if (remarkKey === NO_PLUGINS && rehypeKey === NO_PLUGINS) {
    const cached = baseProcessorCache.get(variant);
    if (cached) return cached;
    const created = createProcessor(undefined, undefined, sourcePositions);
    baseProcessorCache.set(variant, created);
    return created;
  }

  let byRehype = hostProcessorCache.get(remarkKey);
  if (!byRehype) {
    byRehype = new WeakMap();
    hostProcessorCache.set(remarkKey, byRehype);
  }
  let byVariant = byRehype.get(rehypeKey);
  if (!byVariant) {
    byVariant = new Map();
    byRehype.set(rehypeKey, byVariant);
  }
  const cached = byVariant.get(variant);
  if (cached) return cached;
  const created = createProcessor(extraRemark, extraRehype, sourcePositions);
  byVariant.set(variant, created);
  return created;
}

/**
 * 取渲染所需的三件套：稳定化组件表、处理器与文案补丁
 * @param config 渲染配置
 * @returns 组件覆盖表、unified 处理器、文案补丁
 * @description 两个渲染入口（按 content 与按 tree）共用，保证配置解读只有一处。
 */
function useRenderPipeline(config?: RenderConfig): {
  overrides: Partial<Record<string, AnyComponent>> | undefined;
  processor: RenderProcessor;
  textPatch: UITextPatch | undefined;
} {
  const overrides = useShallowStable(config?.components);
  const extraRemark = useShallowStable(config?.remarkPlugins);
  const extraRehype = useShallowStable(config?.rehypePlugins);
  const sourcePositions = config?.sourcePositions;
  const text = useShallowStable(config?.text);
  const messages = useShallowStable(config?.messages);
  // 旧 `text` 与新 `messages` 合并，新字段优先；两者都未给时保持 undefined，避免无谓重建
  const textPatch = useMemo<UITextPatch | undefined>(() => {
    if (!text) return messages;
    if (!messages) return text;
    return { ...text, ...messages };
  }, [text, messages]);
  const processor = useMemo(
    () => getProcessor(extraRemark, extraRehype, sourcePositions),
    [extraRemark, extraRehype, sourcePositions],
  );
  return { overrides, processor, textPatch };
}

/**
 * hast → React 元素
 * @param hast hast 根节点
 * @param overrides 宿主组件覆盖表
 * @returns React 节点
 */
function hastToReact(hast: HastRoot, overrides?: Partial<Record<string, AnyComponent>>): ReactNode {
  return toJsxRuntime(hast, {
    Fragment,
    jsx,
    jsxs,
    components: { ...mdxComponents, ...overrides } as never,
  });
}

/**
 * 渲染外壳：Provider + 容器 div
 * @param props 类名、配置、文案补丁与子节点
 * @returns React 元素
 */
function RenderShell({
  className,
  config,
  textPatch,
  children,
}: {
  className?: string;
  config?: RenderConfig;
  textPatch: UITextPatch | undefined;
  children: ReactNode;
}): ReactElement {
  return (
    <MdEngineProvider
      locale={config?.locale}
      fallbackLocale={config?.fallbackLocale}
      messages={textPatch}
    >
      <MdDefaultTheme>
        <div className={className}>{children}</div>
      </MdDefaultTheme>
    </MdEngineProvider>
  );
}

/**
 * 渲染 Markdown 为 React 元素
 * @param props 内容、外层类名与配置
 * @returns 渲染结果
 */
export default function MarkdownRenderer({
  content,
  className,
  config,
}: MarkdownRendererProps): ReactElement {
  const { overrides, processor, textPatch } = useRenderPipeline(config);
  const rendered = useMemo(() => {
    const source = content ?? "";
    const mdast = processor.parse(source) as Root;
    // 与 parse() 共用的解析期后处理（提升块级公式 → 深度裁剪 → 图表判定）。
    // 必须在 runSync 之前：此处能拿到原文，而 unified 的 runSync(tree) 会新建空 vfile，
    // 插件里读不到 source。诊断本身在渲染侧用不上，只取副作用——
    // 少了这一步就会出现"编辑器提示超限、页面照样出图"的分叉
    applySourceTransforms(mdast, source);
    return hastToReact(processor.runSync(mdast) as HastRoot, overrides);
  }, [content, overrides, processor]);

  return (
    <RenderShell className={className} config={config} textPatch={textPatch}>
      {rendered}
    </RenderShell>
  );
}

/** 已解析树的渲染参数（内部通道，不从主入口导出） */
export interface MarkdownTreeRendererProps {
  /** 已跑过解析期后处理的 mdast 根节点（只读，不要再交给其他渲染器复用） */
  tree: Root;
  className?: string;
  config?: RenderConfig;
}

/**
 * 用已解析的 mdast 渲染（内部通道）
 * @param props 树、类名与配置
 * @returns 渲染结果
 * @description 编辑器把 `parse()` 的产物直接交进来，省掉第二次 `fromMarkdown`。
 *   入口未在 `index.ts` 导出，因此不属于对外契约。
 *   调用方须保证：`tree` 已执行过 `foldInlineItems` 与 `applySourceTransforms`
 *   （即 `parse()` 的返回值），且交出后视为只读。
 */
export function MarkdownTreeRenderer({
  tree,
  className,
  config,
}: MarkdownTreeRendererProps): ReactElement {
  const { overrides, processor, textPatch } = useRenderPipeline(config);
  const rendered = useMemo(
    () => hastToReact(processor.runSync(tree) as HastRoot, overrides),
    [tree, overrides, processor],
  );

  return (
    <RenderShell className={className} config={config} textPatch={textPatch}>
      {rendered}
    </RenderShell>
  );
}
