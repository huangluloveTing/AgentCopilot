import { useState, useEffect } from "react";

interface DocEntry {
  frontmatter: {
    id: string;
    title: string;
    summary: string;
    type: string;
    tags: string[];
    created: string;
    updated: string;
  };
  path: string;
}

interface Props {
  entry: DocEntry | null;
}

export function PreviewPanel({ entry }: Props) {
  const [content, setContent] = useState("");

  useEffect(() => {
    if (!entry) {
      setContent("");
      return;
    }
    async function load() {
      try {
        const res = await fetch(
          `http://localhost:9527/documents/${entry!.frontmatter.id}`
        );
        const data = await res.json();
        if (data.success) {
          setContent(data.data.content);
        }
      } catch {
        setContent("加载失败");
      }
    }
    load();
  }, [entry]);

  if (!entry) {
    return (
      <div className="flex items-center justify-center h-full text-sm text-[var(--color-text-muted)]">
        <p>选择文件以预览</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <header className="shrink-0 p-4 border-b border-[var(--color-border)] space-y-1">
        <h3 className="text-sm font-semibold">{entry.frontmatter.title}</h3>
        <p className="text-xs text-[var(--color-text-muted)]">
          {entry.frontmatter.summary}
        </p>
        <div className="flex gap-2 text-xs text-[var(--color-text-muted)]">
          <span>{entry.frontmatter.type}</span>
          <span>
            {new Date(entry.frontmatter.updated).toLocaleDateString("zh-CN")}
          </span>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto p-4">
        <div className="text-sm leading-relaxed whitespace-pre-wrap">
          {content || "加载中..."}
        </div>
      </div>
    </div>
  );
}
