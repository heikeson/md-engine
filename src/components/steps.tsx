/**
 * @file 步骤容器（`<Steps>` / `<Step>`）
 * @description 聚合内层 `<Step title="…">` 为带序号竖线的步骤列表；序号标记使用 StarUI Tag，
 *   连接线与文字走 `--star-*` 令牌，随宿主材质包换肤。
 * @created 2026-09-03 21:54
 * @updated 2026-12-15 序号与配色迁移到 @heikeson/starui 令牌 / Tag
 */

"use client";

import { Children, isValidElement, type ReactNode } from "react";
import { Tag } from "@heikeson/starui/tag";

/**
 * 步骤列表
 * @param children 内层 step 元素集合
 * @returns 步骤列表节点
 */
export default function Steps({ children }: { children?: ReactNode }) {
  const items = Children.toArray(children).filter(isValidElement);
  return (
    <div className="steps">
      {items.map((el, i) => {
        const { title, children: body } = el.props as { title?: string; children?: ReactNode };
        return (
          <div className="step" key={i}>
            <Tag size="small" variant="solid" shape="pill" color="primary" className="step-marker">
              {i + 1}
            </Tag>
            <div className="step-body">
              {title ? <div className="step-title">{title}</div> : null}
              <div className="step-content">{body}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
