/**
 * @file 默认材质边界（StarUI 材质包接入）
 * @description 渲染器 / 编辑器默认使用 `plain` 材质（静态 CSS 在 styles/plain-pack.css，
 *   根节点输出 `data-star-surface="plain"`），无需每个实例在 DOM 里重复注入材质样式；
 *   宿主若已在外部挂载 `StylePackProvider`（含 `ThemeProvider stylePacks`），则完全沿用宿主的
 *   材质上下文，并在客户端把 `plain` 补注册进宿主注册表，宿主切材质时引擎组件一起变。
 * @created 2026-12-15
 * @updated 2026-12-15 默认材质改为静态 CSS，去掉每实例 StylePackProvider / OrnamentDefs 重复标记
 */

"use client";

import { useEffect, type ReactNode } from "react";
import { useOptionalStylePacks } from "@heikeson/starui/theme-provider";
import { plainStylePack } from "@heikeson/starui/style-packs/plain";

/** 宿主材质上下文类型 */
type HostPacks = NonNullable<ReturnType<typeof useOptionalStylePacks>>;

/**
 * 宿主材质注册桥：确保 `plain` 在宿主注册表中（缺失时补注册）
 * @param props 宿主材质上下文与子节点
 * @returns 子节点
 */
function HostPackBridge({ hostPacks, children }: { hostPacks: HostPacks; children: ReactNode }): ReactNode {
  useEffect(() => {
    if (!hostPacks.has("plain")) hostPacks.register(plainStylePack);
  }, [hostPacks]);
  return <>{children}</>;
}

/**
 * 默认材质边界
 * @param props 子树
 * @returns 无宿主材质上下文时以 `plain` 材质作用域包裹，否则透传并补注册 plain
 */
export function MdDefaultTheme({ children }: { children: ReactNode }): ReactNode {
  const hostPacks = useOptionalStylePacks();
  if (hostPacks) {
    return <HostPackBridge hostPacks={hostPacks}>{children}</HostPackBridge>;
  }
  return (
    <div data-star-surface="plain" data-md-theme="plain" className="contents">
      {children}
    </div>
  );
}
