import { useState, useEffect, useCallback } from "react";
import { fetchDocuments } from "../../api/client";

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
  onSelect?: (entry: DocEntry) => void;
}

export function DocumentTree({ onSelect }: Props) {
  const [entries, setEntries] = useState<DocEntry[]>([]);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetchDocuments(query);
      if (res.success) {
        setEntries(res.data || []);
      }
    } catch {
      // Server not available
    }
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = typeFilter
    ? entries.filter((e) => e.frontmatter.type === typeFilter)
    : entries;

  const types = ["note", "spec", "decision", "research", "daily"];

  return (
    <div className="flex flex-col h-full">
      <header className="h-12 shrink-0 flex items-center px-4 border-b border-[var(--color-border)]">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
          知识库
        </h2>
      </header>

      <div className="p-2 space-y-2">
        <input
          className="w-full rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-1 text-xs outline-none focus:border-[var(--color-accent)]"
          placeholder="搜索文档..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="flex flex-wrap gap-1">
          <button
            className={`text-xs px-2 py-0.5 rounded transition-colors ${
              !typeFilter
                ? "bg-[var(--color-accent)] text-white"
                : "bg-[var(--color-bg)] text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
            }`}
            onClick={() => setTypeFilter("")}
          >
            全部
          </button>
          {types.map((t) => (
            <button
              key={t}
              className={`text-xs px-2 py-0.5 rounded transition-colors ${
                typeFilter === t
                  ? "bg-[var(--color-accent)] text-white"
                  : "bg-[var(--color-bg)] text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              }`}
              onClick={() => setTypeFilter(typeFilter === t ? "" : t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {filtered.length === 0 ? (
          <p className="text-xs text-[var(--color-text-muted)] p-2">
            {query ? "无匹配结果" : "暂无文档"}
          </p>
        ) : (
          <ul className="space-y-0.5">
            {filtered.map((entry) => (
              <li
                key={entry.frontmatter.id}
                className="rounded px-2 py-1.5 cursor-pointer hover:bg-[var(--color-bg)] transition-colors"
                onClick={() => onSelect?.(entry)}
              >
                <p className="text-xs font-medium truncate">
                  {entry.frontmatter.title}
                </p>
                <p className="text-xs text-[var(--color-text-muted)] truncate mt-0.5">
                  {entry.frontmatter.summary}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
