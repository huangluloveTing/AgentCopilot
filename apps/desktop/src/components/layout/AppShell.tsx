import { useState, useCallback } from "react";
import { Layout, Modal } from "antd";
import { ChatPanel } from "../chat/ChatPanel";
import { DocumentTree } from "../documents/DocumentTree";
import { PreviewPanel } from "../documents/PreviewPanel";
import { SettingsPanel } from "../settings/SettingsPanel";
import { ThreadList, type ThreadInfo } from "../threads/ThreadList";

const { Sider, Content } = Layout;

export interface DocEntry {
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

type LeftTab = "threads" | "knowledge";

export function AppShell() {
  const [leftTab, setLeftTab] = useState<LeftTab>("threads");
  const [selectedDoc, setSelectedDoc] = useState<DocEntry | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Thread state
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [threadRefreshKey, setThreadRefreshKey] = useState(0);

  const handleSelectDoc = useCallback((entry: DocEntry) => {
    setSelectedDoc(entry);
    setModalOpen(true);
  }, []);

  const handleRefreshDocuments = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const handleSelectThread = useCallback((thread: ThreadInfo) => {
    setActiveThreadId(thread.id);
  }, []);

  const handleCreateThread = useCallback((thread: ThreadInfo) => {
    setActiveThreadId(thread.id);
    setThreadRefreshKey((k) => k + 1);
  }, []);

  return (
    <Layout style={{ height: "100vh" }}>
      <Sider
        width={260}
        style={{
          background: "rgba(15, 20, 30, 0.7)",
          backdropFilter: "blur(12px)",
          borderRight: "1px solid rgba(56, 189, 248, 0.12)",
        }}
      >
        <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
          {/* Tab bar */}
          <div style={{ display: "flex", borderBottom: "1px solid rgba(56,189,248,0.12)" }}>
            {(["threads", "knowledge"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setLeftTab(tab)}
                style={{
                  flex: 1,
                  background: "none",
                  border: "none",
                  borderBottom: leftTab === tab
                    ? "2px solid transparent"
                    : "2px solid transparent",
                  borderImage: leftTab === tab
                    ? "linear-gradient(90deg, #38bdf8, #0ea5e9) 1"
                    : undefined,
                  color: leftTab === tab ? "#38bdf8" : "#7d8590",
                  fontSize: 11,
                  fontWeight: leftTab === tab ? 600 : 400,
                  cursor: "pointer",
                  padding: "10px 0",
                  transition: "all 200ms ease",
                }}
              >
                {tab === "threads" ? "会话" : "知识库"}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div style={{ flex: 1, overflow: "hidden" }}>
            {leftTab === "threads" ? (
              <ThreadList
                activeId={activeThreadId}
                onSelect={handleSelectThread}
                onCreate={handleCreateThread}
                refreshKey={threadRefreshKey}
              />
            ) : (
              <DocumentTree
                onSelect={handleSelectDoc}
                refreshKey={refreshKey}
              />
            )}
          </div>
        </div>
      </Sider>

      <Content style={{ display: "flex", flexDirection: "column" }}>
        <ChatPanel
          onNavigateToSettings={() => {}}
          onDocumentSaved={handleRefreshDocuments}
          threadId={activeThreadId}
        />
      </Content>

      <Sider
        width={400}
        style={{
          background: "rgba(15, 20, 30, 0.7)",
          backdropFilter: "blur(12px)",
          borderLeft: "1px solid rgba(56, 189, 248, 0.12)",
        }}
      >
        <SettingsPanel />
      </Sider>

      <Modal
        title={selectedDoc?.frontmatter.title}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={720}
        style={{ top: 40 }}
        styles={{
          body: { maxHeight: "calc(100vh - 200px)", overflow: "auto", padding: 16 },
        }}
      >
        {selectedDoc && <PreviewPanel entry={selectedDoc} />}
      </Modal>
    </Layout>
  );
}
