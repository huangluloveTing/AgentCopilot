import { useState, useCallback } from "react";
import { ChatPanel } from "../chat/ChatPanel";
import { DocumentTree } from "../documents/DocumentTree";
import { PreviewPanel } from "../documents/PreviewPanel";
import { SettingsPanel } from "../settings/SettingsPanel";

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

type RightTab = "preview" | "settings";

export function AppShell() {
  const [rightTab, setRightTab] = useState<RightTab>("preview");
  const [selectedDoc, setSelectedDoc] = useState<DocEntry | null>(null);

  const handleSelectDoc = useCallback((entry: DocEntry) => {
    setSelectedDoc(entry);
    setRightTab("preview");
  }, []);

  const handleNavigateToSettings = useCallback(() => {
    setRightTab("settings");
  }, []);

  return (
    <div className="flex h-full w-full">
      {/* Left: Document Tree */}
      <aside className="w-64 shrink-0 border-r border-[var(--color-border)] bg-[var(--color-surface)]">
        <DocumentTree onSelect={handleSelectDoc} />
      </aside>

      {/* Center: Chat */}
      <main className="flex flex-1 flex-col min-w-0">
        <ChatPanel onNavigateToSettings={handleNavigateToSettings} />
      </main>

      {/* Right: Preview or Settings */}
      <aside className="w-96 shrink-0 border-l border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="h-9 flex items-center border-b border-[var(--color-border)]">
          <button
            className={`flex-1 text-xs py-2 transition-colors ${
              rightTab === "preview"
                ? "text-[var(--color-text)] border-b border-[var(--color-accent)]"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
            }`}
            onClick={() => setRightTab("preview")}
          >
            文档预览
          </button>
          <button
            className={`flex-1 text-xs py-2 transition-colors ${
              rightTab === "settings"
                ? "text-[var(--color-text)] border-b border-[var(--color-accent)]"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
            }`}
            onClick={() => setRightTab("settings")}
          >
            设置
          </button>
        </div>
        <div className="flex-1 overflow-hidden">
          {rightTab === "preview" ? (
            <PreviewPanel entry={selectedDoc} />
          ) : (
            <SettingsPanel />
          )}
        </div>
      </aside>
    </div>
  );
}
