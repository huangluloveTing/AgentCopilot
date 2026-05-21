import { useState, useEffect, useCallback } from "react";
import { Button, Typography, Popconfirm, Space } from "antd";
import { PlusOutlined, DeleteOutlined, MessageOutlined } from "@ant-design/icons";
import {
  fetchThreads,
  createThread,
  deleteThreadRequest,
} from "../../api/client";

const { Text } = Typography;

export interface ThreadInfo {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

interface Props {
  activeId: string | null;
  onSelect: (thread: ThreadInfo) => void;
  onCreate: (thread: ThreadInfo) => void;
  refreshKey: number;
}

export function ThreadList({ activeId, onSelect, onCreate, refreshKey }: Props) {
  const [threads, setThreads] = useState<ThreadInfo[]>([]);

  const load = useCallback(async () => {
    try {
      const res = await fetchThreads();
      if (res.success) setThreads(res.data || []);
    } catch {
      // Server not available
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  async function handleCreate() {
    try {
      const res = await createThread();
      if (res.success) {
        onCreate(res.data);
        await load();
      }
    } catch {
      // ignore
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteThreadRequest(id);
      await load();
    } catch {
      // ignore
    }
  }

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <div
        style={{
          height: 48,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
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
          会话
        </Text>
        <Button
          type="text"
          size="small"
          icon={<PlusOutlined />}
          onClick={handleCreate}
          style={{ color: "#7d8590" }}
        />
      </div>

      <div style={{ flex: 1, overflow: "auto", padding: "4px 8px" }}>
        {threads.length === 0 && (
          <Text type="secondary" style={{ fontSize: 12, padding: 12, display: "block" }}>
            暂无会话
          </Text>
        )}
        {threads.map((t) => (
          <div
            key={t.id}
            onClick={() => onSelect(t)}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "8px 10px",
              borderRadius: 6,
              cursor: "pointer",
              marginBottom: 2,
              background: t.id === activeId ? "rgba(56,189,248,0.1)" : "transparent",
              transition: "background 150ms",
            }}
            onMouseEnter={(e) => {
              if (t.id !== activeId)
                (e.currentTarget as HTMLElement).style.background = "rgba(56,189,248,0.05)";
            }}
            onMouseLeave={(e) => {
              if (t.id !== activeId)
                (e.currentTarget as HTMLElement).style.background = "transparent";
            }}
          >
            <Space size={8} style={{ minWidth: 0, flex: 1 }}>
              <MessageOutlined
                style={{ fontSize: 12, color: t.id === activeId ? "#38bdf8" : "#7d8590" }}
              />
              <Text
                style={{
                  fontSize: 12,
                  color: t.id === activeId ? "#e6edf3" : "#7d8590",
                }}
                ellipsis
              >
                {t.title}
              </Text>
            </Space>
            <Popconfirm
              title="删除会话？"
              onConfirm={() => handleDelete(t.id)}
              okText="确认"
              cancelText="取消"
            >
              <Button
                type="text"
                size="small"
                icon={<DeleteOutlined />}
                style={{ color: "#7d8590", opacity: 0.5 }}
                onClick={(e) => e.stopPropagation()}
              />
            </Popconfirm>
          </div>
        ))}
      </div>
    </div>
  );
}
