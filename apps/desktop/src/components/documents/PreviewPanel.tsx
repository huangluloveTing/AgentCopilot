import { useState, useEffect } from "react";
import { Typography, Tag, Space } from "antd";
import type { DocEntry } from "../layout/AppShell";
import { MarkdownRenderer } from "../shared/MarkdownRenderer";

const { Title, Text } = Typography;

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
        if (data.success) setContent(data.data.content);
      } catch {
        setContent("加载失败");
      }
    }
    load();
  }, [entry]);

  if (!entry) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100%",
        }}
      >
        <Text type="secondary" style={{ fontSize: 13 }}>
          选择文件以预览
        </Text>
      </div>
    );
  }

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <div
        style={{
          padding: 16,
          borderBottom: "1px solid rgba(56, 189, 248, 0.12)",
          flexShrink: 0,
        }}
      >
        <Title level={5} style={{ margin: 0, color: "#e6edf3" }}>
          {entry.frontmatter.title}
        </Title>
        <Text type="secondary" style={{ fontSize: 12, display: "block", marginTop: 4 }}>
          {entry.frontmatter.summary}
        </Text>
        <Space size={8} style={{ marginTop: 8 }}>
          <Tag>{entry.frontmatter.type}</Tag>
          <Text type="secondary" style={{ fontSize: 11 }}>
            {new Date(entry.frontmatter.updated).toLocaleDateString("zh-CN")}
          </Text>
        </Space>
      </div>
      <div style={{ flex: 1, overflow: "auto", padding: 16 }}>
        <div style={{ fontSize: 14, lineHeight: 1.7 }}>
          {content ? (
            <MarkdownRenderer content={content} />
          ) : (
            <Text type="secondary">加载中...</Text>
          )}
        </div>
      </div>
    </div>
  );
}
