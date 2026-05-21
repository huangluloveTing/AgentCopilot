import { useState, useRef, useEffect, useCallback } from "react";
import { Input, Button, Typography, Space } from "antd";
import { sendChatMessage, saveDocument, fetchProfiles, fetchThreadMessages } from "../../api/client";
import type { ChatMessage, SuggestedDoc } from "../../types";
import { ConfirmCard } from "./ConfirmCard";
import { MarkdownRenderer } from "../shared/MarkdownRenderer";

function stripSuggestBlock(text: string): string {
  return text.replace(/\[SUGGEST_DOC\][\s\S]*?\[\/SUGGEST_DOC\]/g, "").trim();
}

const { TextArea } = Input;
const { Text } = Typography;

interface Props {
  onNavigateToSettings: () => void;
  onDocumentSaved: () => void;
  threadId: string | null;
}

export function ChatPanel({ onNavigateToSettings, onDocumentSaved, threadId }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentDoc, setCurrentDoc] = useState<SuggestedDoc | null>(null);
  const [showGating, setShowGating] = useState(false);
  const [localThreadId, setLocalThreadId] = useState<string | null>(threadId);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Keep localThreadId in sync when prop changes
  useEffect(() => {
    setLocalThreadId(threadId);
  }, [threadId]);

  // Load thread history when threadId changes
  useEffect(() => {
    async function loadHistory() {
      if (!threadId) {
        setMessages([]);
        return;
      }
      try {
        const res = await fetchThreadMessages(threadId);
        if (res.success && res.data) {
          setMessages(
            res.data.map((m: { role: string; content: string; id: number }) => ({
              id: String(m.id),
              role: m.role as "user" | "assistant",
              content: m.content,
            }))
          );
        }
      } catch {
        setMessages([]);
      }
    }
    loadHistory();
  }, [threadId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, currentDoc, showGating]);

  async function checkProfiles(): Promise<boolean> {
    try {
      const res = await fetchProfiles();
      return res.success && res.data && res.data.length > 0;
    } catch {
      return false;
    }
  }

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || loading) return;

    const profileOk = await checkProfiles();
    if (!profileOk) {
      setShowGating(true);
      return;
    }
    setShowGating(false);

    const userMsg: ChatMessage = { id: Date.now().toString(), role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    setCurrentDoc(null);

    const allMessages = [...messages, userMsg].map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

    const assistantId = (Date.now() + 1).toString();
    let assistantContent = "";

    setMessages((prev) => [
      ...prev,
      { id: assistantId, role: "assistant", content: "" },
    ]);

    const result = await sendChatMessage(
      allMessages,
      {
        onText(text) {
          assistantContent += text;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: assistantContent } : m
            )
          );
        },
        onSuggest(doc) {
          setCurrentDoc({
            title: doc.title,
            summary: doc.summary,
            type: doc.type as SuggestedDoc["type"],
            dir: doc.dir,
            content: doc.content,
          });
        },
        onError(message) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: `Error: ${message}` } : m
            )
          );
        },
        onDone() {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: stripSuggestBlock(m.content) }
                : m
            )
          );
          setLoading(false);
        },
      },
      { threadId: localThreadId || undefined }
    );

    // If server auto-created a thread, update our threadId
    if (result.threadId && !localThreadId) {
      setLocalThreadId(result.threadId);
    }
  }, [input, loading, messages]);

  async function handleConfirmSave(doc: SuggestedDoc) {
    const id = `${doc.title.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`;
    await saveDocument({
      id,
      title: doc.title,
      summary: doc.summary,
      type: doc.type,
      tags: [],
      content: doc.content,
      dir: doc.dir,
    });
    setCurrentDoc(null);
    onDocumentSaved();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div
        style={{
          height: 48,
          display: "flex",
          alignItems: "center",
          padding: "0 16px",
          borderBottom: "1px solid rgba(56, 189, 248, 0.12)",
          flexShrink: 0,
        }}
      >
        <Text strong style={{ fontSize: 14 }}>AgentCopilot</Text>
      </div>

      <div style={{ flex: 1, overflow: "auto", padding: "16px" }}>
        {messages.length === 0 && !showGating && (
          <div style={{ textAlign: "center", marginTop: 80 }}>
            <Text strong style={{ fontSize: 18 }}>AgentCopilot</Text>
            <br />
            <Text type="secondary" style={{ marginTop: 8 }}>
              开始对话，知识会被自动沉淀为文档
            </Text>
            <div style={{ marginTop: 24 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                /save &lt;type&gt; — 手动保存文档<br />
                /research — 启动调研<br />
                /review — 代码审查<br />
                /translate — 翻译文本
              </Text>
            </div>
          </div>
        )}

        {showGating && (
          <div
            className="animate-slide-in"
            style={{
              maxWidth: 420,
              margin: "40px auto",
              padding: 24,
              borderRadius: 8,
              border: "1px solid #38bdf8",
              background: "rgba(15, 20, 30, 0.7)",
              backdropFilter: "blur(12px)",
              textAlign: "center",
            }}
          >
            <Space orientation="vertical" size="middle">
              <Text strong style={{ fontSize: 14 }}>
                尚未配置 LLM 模型，请在设置中添加
              </Text>
              <Text type="secondary" style={{ fontSize: 12 }}>
                需要先配置一个大模型 API 才能开始对话
              </Text>
              <Button type="primary" onClick={onNavigateToSettings}>
                前往设置
              </Button>
            </Space>
          </div>
        )}

        <Space orientation="vertical" size={12} style={{ width: "100%" }}>
          {messages.map((m) => (
            <div
              key={m.id}
              className="animate-fade-in-up"
              style={{
                display: "flex",
                justifyContent: m.role === "user" ? "flex-end" : "flex-start",
              }}
            >
              <div
                style={{
                  maxWidth: "70%",
                  padding: "8px 16px",
                  borderRadius: 8,
                  fontSize: 14,
                  lineHeight: 1.6,
                  whiteSpace: "pre-wrap",
                  ...(m.role === "user"
                    ? {
                        background: "linear-gradient(135deg, #38bdf8, #0ea5e9)",
                        color: "#fff",
                      }
                    : {
                        background: "#0f141e",
                        border: "1px solid rgba(56, 189, 248, 0.12)",
                        color: "#e6edf3",
                      }),
                }}
              >
                {m.content ? (
                  <MarkdownRenderer content={m.content} />
                ) : (
                  loading && m.role === "assistant" && "思考中..."
                )}
              </div>
            </div>
          ))}
        </Space>

        {currentDoc && (
          <div style={{ marginTop: 12 }}>
            <ConfirmCard
              doc={currentDoc}
              onConfirm={handleConfirmSave}
              onDismiss={() => setCurrentDoc(null)}
            />
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div
        style={{
          flexShrink: 0,
          padding: "12px 16px",
          borderTop: "1px solid rgba(56, 189, 248, 0.12)",
        }}
      >
        <Space.Compact style={{ width: "100%" }}>
          <TextArea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="输入消息... Enter 发送，Shift+Enter 换行"
            autoSize={{ minRows: 2, maxRows: 4 }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            style={{
              background: "#0f141e",
              borderColor: "rgba(56, 189, 248, 0.12)",
              color: "#e6edf3",
            }}
          />
          <Button
            type="primary"
            onClick={send}
            disabled={loading || !input.trim()}
            style={{ height: "auto" }}
          >
            发送
          </Button>
        </Space.Compact>
      </div>
    </div>
  );
}
