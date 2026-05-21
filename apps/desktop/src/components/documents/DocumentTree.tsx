import { useState, useEffect, useCallback } from "react";
import { Input, Tag, Typography, Empty } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { fetchDocuments } from "../../api/client";
import type { DocEntry } from "../layout/AppShell";

const { Text } = Typography;

const DOC_TYPES = ["note", "spec", "decision", "research", "daily"] as const;

interface Props {
  onSelect?: (entry: DocEntry) => void;
  refreshKey?: number;
}

export function DocumentTree({ onSelect, refreshKey = 0 }: Props) {
  const [entries, setEntries] = useState<DocEntry[]>([]);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetchDocuments(query);
      if (res.success) setEntries(res.data || []);
    } catch {
      // Server not available
    }
  }, [query]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const filtered = typeFilter
    ? entries.filter((e) => e.frontmatter.type === typeFilter)
    : entries;

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <div
        style={{
          height: 48,
          display: "flex",
          alignItems: "center",
          padding: "0 12px",
          borderBottom: "1px solid rgba(56, 189, 248, 0.12)",
          flexShrink: 0,
        }}
      >
        <Text
          strong
          style={{
            fontSize: 11,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            color: "#7d8590",
          }}
        >
          知识库
        </Text>
      </div>

      <div style={{ padding: "8px 12px", flexShrink: 0 }}>
        <Input
          size="small"
          placeholder="搜索文档..."
          prefix={<SearchOutlined style={{ color: "#7d8590" }} />}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          allowClear
          style={{
            background: "#0f141e",
            borderColor: "rgba(56, 189, 248, 0.12)",
            color: "#e6edf3",
          }}
        />
        <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: 4 }}>
          <Tag
            style={{ cursor: "pointer", fontSize: 11 }}
            color={!typeFilter ? "blue" : undefined}
            onClick={() => setTypeFilter("")}
          >
            全部
          </Tag>
          {DOC_TYPES.map((t) => (
            <Tag
              key={t}
              style={{ cursor: "pointer", fontSize: 11 }}
              color={typeFilter === t ? "blue" : undefined}
              onClick={() => setTypeFilter(typeFilter === t ? "" : t)}
            >
              {t}
            </Tag>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, overflow: "auto", padding: "4px 12px" }}>
        {filtered.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <Text type="secondary" style={{ fontSize: 12 }}>
                {query ? "无匹配结果" : "暂无文档"}
              </Text>
            }
            style={{ marginTop: 32 }}
          />
        ) : (
          filtered.map((entry) => (
            <div
              key={entry.frontmatter.id}
              onClick={() => onSelect?.(entry)}
              style={{
                padding: "6px 8px",
                borderRadius: 6,
                cursor: "pointer",
                marginBottom: 2,
                transition: "background 150ms",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background =
                  "rgba(56,189,248,0.08)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = "transparent";
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Tag style={{ fontSize: 10, lineHeight: "18px", padding: "0 4px" }}>
                  {entry.frontmatter.type}
                </Tag>
                <Text style={{ fontSize: 12 }} ellipsis>
                  {entry.frontmatter.title}
                </Text>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
