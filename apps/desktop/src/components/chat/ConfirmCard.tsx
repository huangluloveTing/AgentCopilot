import { Card, Button, Tag, Typography, Space } from "antd";
import type { SuggestedDoc } from "../../types";
import { MarkdownRenderer } from "../shared/MarkdownRenderer";

const { Text } = Typography;

interface Props {
  doc: SuggestedDoc;
  onConfirm: (doc: SuggestedDoc) => void;
  onDismiss: () => void;
}

export function ConfirmCard({ doc, onConfirm, onDismiss }: Props) {
  return (
    <Card
      className="animate-slide-in"
      size="small"
      title={
        <Text style={{ fontSize: 12, color: "#38bdf8" }}>
          AI 建议保存文档
        </Text>
      }
      style={{
        maxWidth: 520,
        borderColor: "#38bdf8",
        background: "rgba(15, 20, 30, 0.7)",
        backdropFilter: "blur(12px)",
      }}
      actions={[
        <Button
          key="confirm"
          type="primary"
          size="small"
          onClick={() => onConfirm(doc)}
        >
          确认保存
        </Button>,
        <Button
          key="dismiss"
          size="small"
          onClick={onDismiss}
        >
          忽略
        </Button>,
      ]}
    >
      <Space orientation="vertical" size={8} style={{ width: "100%" }}>
        <div>
          <Text type="secondary" style={{ fontSize: 11 }}>标题</Text>
          <br />
          <Text strong style={{ fontSize: 13 }}>{doc.title}</Text>
        </div>
        <div>
          <Text type="secondary" style={{ fontSize: 11 }}>摘要</Text>
          <br />
          <Text style={{ fontSize: 13 }}>{doc.summary}</Text>
        </div>
        <Space size={8}>
          <Tag>{doc.type}</Tag>
          <Text type="secondary" style={{ fontSize: 12 }}>{doc.dir}/</Text>
        </Space>
        <div
          style={{
            maxHeight: 160,
            overflow: "auto",
            background: "#0a0e14",
            borderRadius: 4,
            padding: "8px 12px",
          }}
        >
          <MarkdownRenderer content={doc.content.slice(0, 2000)} />
        </div>
      </Space>
    </Card>
  );
}
