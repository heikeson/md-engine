/**
 * @file 折叠面板子项（`<AccItem title="…">`）
 * @description 独立使用时的折叠条目；基于 StarUI Accordion 单条渲染，作为 `<Accordion>` 子项时
 *   由父组件读取属性后统一绘制（不经过本组件）。
 * @created 2026-09-03 22:17
 * @updated 2026-12-15 迁移到 @heikeson/starui Accordion 实现
 */
"use client";

import { useState, type ReactNode } from "react";
import {
  Accordion as StarAccordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@heikeson/starui/accordion";
import { cn } from "../internal/cn";

/** 子项参数 */
export interface AccItemProps {
  title?: string;
  /** 锚点 id，供 `#id` 深链定位 */
  id?: string;
  /** `open` 默认展开；`close` 或省略则默认收起 */
  type?: string;
  /** 深链命中时由父级传入，优先级高于 type */
  defaultOpen?: boolean;
  children?: ReactNode;
}

/**
 * 折叠面板子项
 * @param props 标题、锚点、默认展开标记与内容
 * @returns 可折叠条目
 */
export default function AccItem({ title, id, type, defaultOpen, children }: AccItemProps) {
  const value = id || "acc-item";
  // 初始展开优先级：深链命中 > type="open" > 收起
  const [open, setOpen] = useState<string[]>(() =>
    Boolean(defaultOpen) || type === "open" ? [value] : [],
  );

  return (
    <StarAccordion
      type="multiple"
      variant="bordered"
      value={open}
      onValueChange={setOpen}
      className="accordion"
    >
      <AccordionItem
        value={value}
        id={id}
        className={cn("accordion-item", open.includes(value) && "open")}
      >
        <AccordionTrigger className="accordion-trigger">{title}</AccordionTrigger>
        <AccordionContent className="accordion-panel">
          <div className="accordion-content">{children}</div>
        </AccordionContent>
      </AccordionItem>
    </StarAccordion>
  );
}
