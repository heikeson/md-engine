/**
 * @file 提示框（`<Callout>`）
 * @description 基于 StarUI Alert 实现：`type` 映射到 Alert 语气，标题 / 自定义图标 / 正文保留原语义，
 *   fumadocs 别名（warn / error / success / idea）只映射到既有语气，不新增视觉分支。
 * @created 2026-09-03 21:54
 * @updated 2026-12-15 迁移到 @heikeson/starui 实现，随材质包换肤
 */

"use client";

import type { ReactNode } from "react";
import { Alert } from "@heikeson/starui/alert";
import { cn } from "../internal/cn";

/** 提示语气（与 StarUI Alert 对齐） */
type AlertTone = "info" | "success" | "warning" | "danger" | "neutral";

/** 类型 → 语气 / 兼容语义类 */
const TYPE_MAP: Record<string, { tone: AlertTone; cls: string }> = {
  note: { tone: "info", cls: "callout-note" },
  info: { tone: "info", cls: "callout-note" },
  tip: { tone: "success", cls: "callout-tip" },
  important: { tone: "warning", cls: "callout-important" },
  warning: { tone: "warning", cls: "callout-warning" },
  caution: { tone: "danger", cls: "callout-caution" },
  danger: { tone: "danger", cls: "callout-caution" },
  // fumadocs 风格别名：只映射到既有语气，不新增视觉分支（语法只增不改）
  warn: { tone: "warning", cls: "callout-warning" },
  error: { tone: "danger", cls: "callout-caution" },
  success: { tone: "success", cls: "callout-tip" },
  idea: { tone: "success", cls: "callout-tip" },
};

/**
 * 提示框
 * @param props 类型、标题、自定义图标与正文
 * @returns 提示框节点
 */
export default function Callout({
  type = "note",
  title,
  icon,
  children,
}: {
  type?: string;
  title?: string;
  /** 自定义图标：字符串（emoji / 短文本，Markdown 属性可用）或 React 节点（TSX 直接使用时可用） */
  icon?: ReactNode;
  children?: ReactNode;
}) {
  const meta = TYPE_MAP[type] ?? TYPE_MAP.note;
  // 字符串图标包一层固定尺寸 span；节点原样渲染；缺省时使用 Alert 按语气生成的默认图标
  const iconNode =
    icon === undefined || icon === null || icon === ""
      ? undefined
      : typeof icon === "string"
        ? (
            <span role="img" aria-label={icon}>
              {icon}
            </span>
          )
        : icon;

  return (
    <Alert
      tone={meta.tone}
      title={title ?? ""}
      description={<div className="callout-body">{children}</div>}
      icon={iconNode}
      className={cn("callout", meta.cls, !title && "callout-inline")}
      data-callout-type={type}
    />
  );
}
