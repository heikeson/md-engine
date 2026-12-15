/**
 * @file 类型表（`<TypeTable>`）
 * @description 基于 StarUI Table 实现：子项 `<TypeItem>` 的属性转换为行数据，表头文案走 UI 文案表；
 *   表格样式与材质随 StarUI 材质包切换。
 * @created 2026-10-24 22:22
 * @updated 2026-12-15 迁移到 @heikeson/starui Table 实现
 */

"use client";

import { Children, isValidElement, type ReactNode } from "react";
import { Table, type TableColumn } from "@heikeson/starui/table";
import { Tag } from "@heikeson/starui/tag";
import { useUIText } from "../internal/text";

/** 类型表行数据 */
interface TypeRow {
  key: string;
  name?: string;
  type?: string;
  default?: string;
  required?: boolean;
  desc?: ReactNode;
}

/**
 * 类型表
 * @param children 内层 `<TypeItem>` 元素
 * @returns 表格
 */
export default function TypeTable({ children }: { children?: ReactNode }) {
  const text = useUIText();
  const empty = text.typeItemEmpty;
  const items = Children.toArray(children).filter(isValidElement);
  const rows: TypeRow[] = items.map((el, i) => {
    const { name, type, default: defaultValue, required, children: desc } = el.props as {
      name?: string;
      type?: string;
      default?: string;
      required?: boolean;
      children?: ReactNode;
    };
    return { key: String(i), name, type, default: defaultValue, required, desc };
  });

  const columns: TableColumn<TypeRow>[] = [
    {
      key: "name",
      title: text.typeTableAttr,
      render: (row) => (
        <span className="type-cell-name">
          <code>{row.name}</code>
          {row.required ? (
            <Tag size="small" variant="soft" color="danger" className="type-required">
              {text.typeItemRequired}
            </Tag>
          ) : null}
        </span>
      ),
    },
    {
      key: "type",
      title: text.typeTableType,
      render: (row) => (
        <span className="type-cell-type">
          <code>{row.type ?? empty}</code>
        </span>
      ),
    },
    {
      key: "default",
      title: text.typeTableDefault,
      render: (row) => <span className="type-cell-default">{row.default ?? empty}</span>,
    },
    {
      key: "desc",
      title: text.typeTableDesc,
      render: (row) => <div className="type-cell-desc">{row.desc}</div>,
    },
  ];

  return (
    <Table
      className="type-table"
      columns={columns}
      dataSource={rows}
      rowKey={(row) => row.key}
      size="sm"
    />
  );
}
