/**
 * @file 卡片网格（`<Cards>` / `<Card>`）
 * @description 基于 StarUI Card 实现：聚合内层 `<Card title="…" href="…" icon="…">`；
 *   href 存在时整卡可点击（`<a>` 包裹），icon 显示在标题左侧；
 *   属性值不经标准 Markdown 链接的协议白名单重写，故此处补渲染侧兜底（审计 4.3）。
 * @created 2026-09-03 21:54
 * @updated 2026-12-15 迁移到 @heikeson/starui 实现
 */
"use client";

import { Children, isValidElement, type ReactNode } from "react";
import { Card as StarCard, CardContent } from "@heikeson/starui/card";
import { isSafeHref } from "../internal/url-policy";

/**
 * 卡片网格
 * @param children 内层 `<Card>` 元素集合
 */
export default function Cards({ children }: { children?: ReactNode }) {
  const items = Children.toArray(children).filter(isValidElement);
  return (
    <div className="cards">
      {items.map((el, i) => {
        const { title, href, icon, description, children: body } = el.props as {
          title?: string;
          href?: string;
          icon?: string;
          /** fumadocs 风格：无正文时可只写描述 */
          description?: string;
          children?: ReactNode;
        };
        // 属性未经外链白名单处理：协议不合规时降级为不可点击卡片，而不是原样输出 href
        const safeHref = href && isSafeHref(href) ? href : undefined;
        const header =
          title || icon ? (
            <div className="card-title">
              {icon ? (
                <span className="card-icon" aria-hidden="true">
                  {icon}
                </span>
              ) : null}
              {title}
            </div>
          ) : undefined;
        const card = (
          <StarCard
            variant="outline"
            size="sm"
            interactive={Boolean(safeHref)}
            header={header}
            className="card"
          >
            <CardContent className="card-body">{body ?? description}</CardContent>
          </StarCard>
        );
        return safeHref ? (
          <a key={i} href={safeHref} className="card-link">
            {card}
          </a>
        ) : (
          <div key={i} className="card-slot">
            {card}
          </div>
        );
      })}
    </div>
  );
}
