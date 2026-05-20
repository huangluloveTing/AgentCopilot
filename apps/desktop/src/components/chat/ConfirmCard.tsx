import type { SuggestedDoc } from "../../types";

interface Props {
  doc: SuggestedDoc;
  onConfirm: (doc: SuggestedDoc) => void;
  onDismiss: () => void;
}

export function ConfirmCard({ doc, onConfirm, onDismiss }: Props) {
  return (
    <div className="max-w-xl rounded-lg border border-[var(--color-accent)] bg-[var(--color-surface)] overflow-hidden">
      <div className="px-4 py-2 bg-[var(--color-accent)]/10 border-b border-[var(--color-border)]">
        <span className="text-xs font-semibold text-[var(--color-accent)]">
          AI 建议保存文档
        </span>
      </div>
      <div className="p-4 space-y-3">
        <div>
          <span className="text-xs text-[var(--color-text-muted)]">标题</span>
          <p className="text-sm font-medium">{doc.title}</p>
        </div>
        <div>
          <span className="text-xs text-[var(--color-text-muted)]">摘要</span>
          <p className="text-sm text-[var(--color-text-muted)]">{doc.summary}</p>
        </div>
        <div className="flex gap-3 text-xs text-[var(--color-text-muted)]">
          <span>类型: {doc.type}</span>
          <span>目录: {doc.dir}/</span>
        </div>
        <div className="max-h-32 overflow-y-auto rounded bg-[var(--color-bg)] p-3 text-xs">
          <pre className="whitespace-pre-wrap font-sans">{doc.content.slice(0, 400)}...</pre>
        </div>
        <div className="flex gap-2 pt-2">
          <button
            className="flex-1 rounded bg-[var(--color-accent)] px-3 py-1.5 text-xs font-medium text-white hover:bg-[var(--color-accent-hover)] transition-colors"
            onClick={() => onConfirm(doc)}
          >
            确认保存
          </button>
          <button
            className="rounded border border-[var(--color-border)] px-3 py-1.5 text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
            onClick={onDismiss}
          >
            忽略
          </button>
        </div>
      </div>
    </div>
  );
}
