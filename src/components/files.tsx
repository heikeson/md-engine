/**
 * @file 文件树容器（`<Files>`）
 * @description 子项为 `<Folder>` 与 `<File>`，按书写顺序渲染成树；外层使用 StarUI Card 承载，
 *   使边框 / 阴影 / 材质钩子（`data-star-card`）随宿主材质包切换。
 *   目录用原生 `<details>` 折叠（服务端友好、零客户端 JS）。
 * @created 2026-09-03 21:54
 * @updated 2026-12-15 外框迁移到 @heikeson/starui Card
 */
import type { ReactNode } from "react";
import { Card } from "@heikeson/starui/card";

/**
 * 文件树
 * @param children 内层 `<Folder>` / `<File>` 元素
 */
export default function Files({ children }: { children?: ReactNode }) {
  return (
    <Card variant="outline" size="sm" flush className="files">
      <div className="files-tree">{children}</div>
    </Card>
  );
}
