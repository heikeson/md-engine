/**
 * @file 折叠面板容器（`<Accordion>` / `<AccItem>`）
 * @description 基于 StarUI Accordion 复合组件实现：聚合内层 `<AccItem title="…" id="…">` 为可折叠列表；
 *   子项带 `id` 时保留 URL hash 深链展开（`#id`）。展开态由适配层受控维护。
 * @created 2026-09-03 21:54
 * @updated 2026-12-15 迁移到 @heikeson/starui 实现
 */
"use client";

import { Children, isValidElement, useEffect, useState, type ReactNode } from "react";
import {
  Accordion as StarAccordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@heikeson/starui/accordion";
import { cn } from "../internal/cn";

/** 折叠子项属性 */
interface AccordItemElementProps {
  title?: string;
  id?: string;
  type?: string;
  defaultOpen?: boolean;
  children?: ReactNode;
}

/**
 * 折叠面板
 * @param children 内层 `<AccItem>` 元素集合
 */
export default function Accordion({ children }: { children?: ReactNode }) {
  const items = Children.toArray(children).filter(isValidElement);
  const values = items.map((el, i) => {
    const { id } = el.props as AccordItemElementProps;
    return id || `item-${i}`;
  });

  // 初始展开：type="open" 或 defaultOpen 的子项
  const [open, setOpen] = useState<string[]>(() =>
    items
      .map((el, i) => {
        const { type, defaultOpen } = el.props as AccordItemElementProps;
        return defaultOpen || type === "open" ? values[i] : null;
      })
      .filter((value): value is string => value !== null),
  );

  // 深链：hash 命中子项 id 时展开对应项；hash 变化时跟随
  useEffect(() => {
    const applyHash = (): void => {
      const raw = window.location.hash.replace(/^#/, "");
      if (!raw) return;
      let id = raw;
      try {
        id = decodeURIComponent(raw);
      } catch {
        /* 非法转义按原文匹配 */
      }
      if (!values.includes(id)) return;
      setOpen((current) => (current.includes(id) ? current : [...current, id]));
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, [values.join("\u0000")]);

  return (
    <StarAccordion
      type="multiple"
      variant="bordered"
      value={open}
      onValueChange={setOpen}
      className="accordion"
    >
      {items.map((el, i) => {
        const { title, id, children: body } = el.props as AccordItemElementProps;
        const value = values[i];
        return (
          <AccordionItem
            key={`${i}:${value}`}
            value={value}
            id={id}
            className={cn("accordion-item", open.includes(value) && "open")}
          >
            <AccordionTrigger className="accordion-trigger">{title}</AccordionTrigger>
            <AccordionContent className="accordion-panel">
              <div className="accordion-content">{body}</div>
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </StarAccordion>
  );
}
