/**
 * @file 图片（`<Image />`）
 * @description 基于 StarUI Image 实现：对齐、宽度、题注与可选题注保留原语义；`zoom` 映射到 StarUI 灯箱预览。
 *   宽度写法：`auto`（原始尺寸不超容器）、`50%` / `1/2`（正文宽度占比）、`360`（像素）或 `20rem` 等长度。
 *   对齐只认 left / center / right，表外取值退回 center；属性值来自正文，不直接拼进 className 或 style。
 * @created 2026-09-03 21:54
 * @updated 2026-12-15 迁移到 @heikeson/starui Image / 灯箱实现
 */
"use client";

import type { ReactNode } from "react";
import { Image as StarImage } from "@heikeson/starui/image";
import { cn } from "../internal/cn";
import { isSafeHref } from "../internal/url-policy";
import { parseWidth } from "../internal/width";

/** 允许的对齐方式 */
const ALIGNS = ["left", "center", "right"] as const;

/** 对齐方式 */
type Align = (typeof ALIGNS)[number];

/** 图片参数 */
export interface ImageProps {
  src?: string;
  alt?: string;
  align?: "left" | "center" | "right";
  /**
   * 宽度
   * @description `auto`（缺省）原始尺寸；`50%` / `1/2` 按正文宽度占比；`360` 按像素；
   *   `20rem` 等按 CSS 长度。写法不合法的值忽略（等同 auto）。
   */
  width?: string | number;
  caption?: string;
  /** 点击放大（布尔属性，写 `zoom` 即为真） */
  zoom?: boolean;
  children?: ReactNode;
}

/**
 * 取合法对齐方式
 * @param value 属性原文
 * @returns 白名单内的值；否则 center
 */
function alignOf(value?: string): Align {
  return value && (ALIGNS as readonly string[]).includes(value) ? (value as Align) : "center";
}

/**
 * 图片（含题注）
 * @param props 图片来源、对齐、宽度、题注与缩放开关
 * @returns 图片元素
 */
export default function Image({
  src,
  alt,
  align: alignProp,
  width,
  caption,
  zoom,
  children,
}: ImageProps) {
  // 属性来自正文，不能直接信任：协议白名单不过就不加载（诊断在 policy-tags 里给）
  const safeSrc = src && isSafeHref(src) ? src : undefined;
  const align = alignOf(alignProp);
  const w = parseWidth(width);

  // 既没有可显示的图，也没有题注：不留一个空 figure 占位
  if (!safeSrc && !caption && !children) return null;

  return (
    <figure className={cn("image", `align-${align}`)} style={w ? { width: w } : undefined}>
      {safeSrc ? (
        <StarImage
          src={safeSrc}
          alt={alt ?? ""}
          variant="plain"
          fit="contain"
          preview={Boolean(zoom)}
          width={w ? "100%" : undefined}
          className={cn("image-img", zoom && "image-img-zoomable")}
        />
      ) : null}
      {caption ? (
        <figcaption>{caption}</figcaption>
      ) : children ? (
        <figcaption>{children}</figcaption>
      ) : null}
    </figure>
  );
}
