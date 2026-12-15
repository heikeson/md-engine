/**
 * @file 选项卡容器
 * @description 基于 StarUI Tabs 复合组件实现：子项标题取 `value`（与 fumadocs 命名一致），
 *   带 `default` 布尔的子项为默认激活项；键盘与 ARIA 由 StarUI 统一处理，并随材质包换肤。
 * @created 2026-09-03 21:54
 * @updated 2026-12-15 迁移到 @heikeson/starui 实现
 */
"use client";

import { Children, isValidElement, type ReactNode } from "react";
import { Tabs as StarTabs, TabsContent, TabsList, TabsTrigger } from "@heikeson/starui/tabs";

/**
 * 选项卡容器
 * @param children 内层 Tab 元素集合
 */
export default function Tabs({ children }: { children?: ReactNode }) {
  const items = Children.toArray(children).filter(isValidElement);
  if (items.length === 0) return null;

  const values = items.map((el, i) => {
    const { value } = el.props as { value?: string };
    return value ?? `tab-${i}`;
  });
  const initialIndex = Math.max(
    0,
    items.findIndex((el) => (el.props as { default?: boolean }).default === true),
  );

  return (
    <StarTabs className="tabs" defaultValue={values[initialIndex]} variant="line">
      <TabsList className="tabs-header">
        {items.map((el, i) => {
          const { value } = el.props as { value?: string };
          return (
            <TabsTrigger key={i} value={values[i]} className="tab-btn">
              {value ?? ""}
            </TabsTrigger>
          );
        })}
      </TabsList>
      {items.map((el, i) => {
        const { children: body } = el.props as { children?: ReactNode };
        return (
          <TabsContent key={i} value={values[i]} className="tab-panel">
            {body}
          </TabsContent>
        );
      })}
    </StarTabs>
  );
}
