import { useState, useCallback } from "react";
import { Layout, Modal } from "antd";
import { SettingOutlined } from "@ant-design/icons";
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
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);

  // Thread state
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [threadRefreshKey, setThreadRefreshKey] = useState(0);

  const handleSelectDoc = useCallback((entry: DocEntry) => {
    setSelectedDoc(entry);
    setDocModalOpen(true);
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
          background: "#ffffff",
          borderRight: "1px solid #e2e8f0",
        }}
      >
        <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", borderBottom: "1px solid #e2e8f0" }}>
            {(["threads", "knowledge"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setLeftTab(tab)}
                style={{
                  flex: 1,
                  background: "none",
                  border: "none",
                  borderBottom: leftTab === tab
                    ? "2px solid #38bdf8"
                    : "2px solid transparent",
                  color: leftTab === tab ? "#38bdf8" : "#94a3b8",
                  fontSize: 12,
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

      <Content style={{ display: "flex", flexDirection: "column", background: "#f8fafc" }}>
        {/* Header: title + settings gear */}
        <div style={{
          height: 48,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px",
          borderBottom: "1px solid #e2e8f0",
          background: "#ffffff",
          flexShrink: 0,
        }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: "#1e293b" }}>
            AgentCopilot
          </span>
          <SettingOutlined
            style={{ fontSize: 16, color: "#64748b", cursor: "pointer" }}
            onClick={() => setSettingsModalOpen(true)}
          />
        </div>

        <div style={{ flex: 1, overflow: "hidden" }}>
          <ChatPanel
            onNavigateToSettings={() => setSettingsModalOpen(true)}
            onDocumentSaved={handleRefreshDocuments}
            threadId={activeThreadId}
          />
        </div>
      </Content>

      {/* Document preview Modal */}
      <Modal
        title={selectedDoc?.frontmatter.title}
        open={docModalOpen}
        onCancel={() => setDocModalOpen(false)}
        footer={null}
        width={720}
        style={{ top: 40 }}
        styles={{ body: { maxHeight: "calc(100vh - 200px)", overflow: "auto", padding: 16 } }}
      >
        {selectedDoc && <PreviewPanel entry={selectedDoc} />}
      </Modal>

      {/* Settings Modal */}
      <Modal
        title="LLM 配置"
        open={settingsModalOpen}
        onCancel={() => setSettingsModalOpen(false)}
        footer={null}
        width={640}
        style={{ top: 40 }}
        styles={{ body: { maxHeight: "calc(100vh - 200px)", overflow: "auto", padding: 0 } }}
      >
        <SettingsPanel />
      </Modal>
    </Layout>
  );
}
