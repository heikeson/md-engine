/**
 * @file 图表顶部工具栏（客户端）
 * @description 左：模式切换（图表 / 源码）；右：复制源码、下载 SVG、下载 PNG。
 *   按钮与复制反馈由 StarUI Button / CopyButton 提供，随材质包换肤。
 * @created 2026-11-01 22:29
 * @updated 2026-12-15 迁移到 @heikeson/starui Button / CopyButton 实现
 */

"use client";

import type { ReactElement } from "react";
import { Button } from "@heikeson/starui/button";
import { CopyButton } from "@heikeson/starui/copy-button";
import { useUIText } from "../internal/text";
import { CodeIcon, CopyIcon, DownloadIcon, ImageIcon } from "./icons";

/** 工具栏参数 */
export interface MermaidHeaderProps {
  /** 当前是否在源码态 */
  showSource: boolean;
  /** 是否已有可导出的图（渲染成功） */
  canExport: boolean;
  /** 图表源码（复制用） */
  source: string;
  /** 图表标题：并入工具栏左侧，不再单独占一行 */
  title?: string;
  /** 切换图表 / 源码 */
  onToggleView: () => void;
  /** 导出 SVG */
  onExportSvg: () => void;
  /** 导出 PNG */
  onExportPng: () => void;
}

/**
 * 图表顶部工具栏
 * @param props 状态与各操作回调
 * @returns 工具栏元素
 * @description 「源码视图 / 图表视图」是同一个按钮的两种文案：按 aria-pressed 表达当前是否处于源码态。
 */
export default function MermaidHeader(props: MermaidHeaderProps): ReactElement {
  const { showSource, canExport, source, title, onToggleView, onExportSvg, onExportPng } = props;
  const text = useUIText();

  return (
    <div className="lkes-mermaid-header">
      <div className="lkes-mermaid-leading">
        <Button
          type="text"
          size="sm"
          className="lkes-mermaid-mode"
          onClick={onToggleView}
          aria-pressed={showSource}
          title={showSource ? text.mermaidToChart : text.mermaidToSource}
          icon={<CodeIcon />}
        >
          {showSource ? text.mermaidChartView : text.mermaidSourceView}
        </Button>
        {title ? <span className="lkes-mermaid-title">{title}</span> : null}
      </div>
      <div className="lkes-mermaid-actions">
        <CopyButton
          type="text"
          size="sm"
          compact
          text={source}
          label={text.mermaidCopySource}
          copiedLabel={text.mermaidCopied}
          failedLabel={text.mermaidCopySource}
          icon={<CopyIcon />}
        />
        <Button type="text" size="sm" onClick={onExportSvg} disabled={!canExport} icon={<DownloadIcon />}>
          {text.mermaidDownloadSvg}
        </Button>
        <Button type="text" size="sm" onClick={onExportPng} disabled={!canExport} icon={<ImageIcon />}>
          {text.mermaidDownloadPng}
        </Button>
      </div>
    </div>
  );
}
