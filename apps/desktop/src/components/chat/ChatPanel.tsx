import { useState, useRef, useEffect, useCallback } from "react";
import { sendChatMessage, saveDocument, fetchProfiles } from "../../api/client";
import type { ChatMessage, SuggestedDoc } from "../../types";
import { ConfirmCard } from "./ConfirmCard";

interface Props {
  onNavigateToSettings: () => void;
}

export function ChatPanel({ onNavigateToSettings }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentDoc, setCurrentDoc] = useState<SuggestedDoc | null>(null);
  const [showGating, setShowGating] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, currentDoc, showGating]);

  // Check profiles on mount
  useEffect(() => {
    checkProfiles();
  }, []);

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

    // Profile gating: check before sending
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

    await sendChatMessage(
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
              m.id === assistantId
                ? { ...m, content: `错误: ${message}` }
                : m
            )
          );
        },
        onDone() {
          setLoading(false);
        },
      }
    );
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
  }

  function handleDismissSuggest() {
    setCurrentDoc(null);
  }

  return (
    <div className="flex flex-col h-full">
      <header className="h-12 shrink-0 flex items-center px-4 border-b border-[var(--color-border)]">
        <h1 className="font-semibold text-sm">AgentCopilot</h1>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 && !showGating && (
          <div className="text-center text-[var(--color-text-muted)] mt-20">
            <p className="text-lg font-medium">AgentCopilot</p>
            <p className="text-sm mt-2">开始对话，知识会被自动沉淀为文档</p>
            <div className="mt-6 text-xs space-y-1">
              <p>/save &lt;type&gt; — 手动保存文档</p>
              <p>/research — 启动调研</p>
              <p>/review — 代码审查</p>
              <p>/translate — 翻译文本</p>
            </div>
          </div>
        )}

        {/* Gating prompt */}
        {showGating && (
          <div className="flex justify-center mt-8">
            <div className="max-w-md rounded-lg border border-[var(--color-accent)] bg-[var(--color-accent)]/5 p-6 text-center space-y-3">
              <p className="text-sm font-medium">
                尚未配置 LLM 模型，请在设置中添加
              </p>
              <p className="text-xs text-[var(--color-text-muted)]">
                需要先配置一个大模型 API 才能开始对话
              </p>
              <button
                className="inline-block rounded bg-[var(--color-accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] transition-colors cursor-pointer"
                onClick={onNavigateToSettings}
              >
                前往设置
              </button>
            </div>
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-2xl rounded-lg px-4 py-2 text-sm leading-relaxed ${
                m.role === "user"
                  ? "bg-[var(--color-accent)] text-white"
                  : "bg-[var(--color-bg)] border border-[var(--color-border)]"
              }`}
            >
              <p className="whitespace-pre-wrap">
                {m.content || (loading && m.role === "assistant" && "思考中...")}
              </p>
            </div>
          </div>
        ))}
        {currentDoc && (
          <div className="flex justify-start">
            <ConfirmCard
              doc={currentDoc}
              onConfirm={handleConfirmSave}
              onDismiss={handleDismissSuggest}
            />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <footer className="shrink-0 p-4 border-t border-[var(--color-border)]">
        <div className="flex gap-2">
          <textarea
            className="flex-1 resize-none rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)] transition-colors"
            rows={2}
            placeholder="输入消息... Enter 发送，Shift+Enter 换行"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
          />
          <button
            className="shrink-0 rounded-lg bg-[var(--color-accent)] px-5 py-2 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] disabled:opacity-50 transition-colors"
            onClick={send}
            disabled={loading || !input.trim()}
          >
            发送
          </button>
        </div>
      </footer>
    </div>
  );
}
