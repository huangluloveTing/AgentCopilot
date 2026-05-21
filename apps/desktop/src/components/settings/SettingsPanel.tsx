import { useState, useEffect, useCallback } from "react";
import {
  Card,
  Button,
  Form,
  Input,
  Select,
  Typography,
  Empty,
  Popconfirm,
  Space,
  Tag,
  message,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import {
  fetchProfiles,
  createProfile,
  updateProfile,
  deleteProfile,
  setActiveProfile,
} from "../../api/client";
import type { LLMProfile } from "../../types";

const { Text } = Typography;

interface FormValues {
  label: string;
  provider: "anthropic" | "openai" | "openai-compatible";
  apiKey: string;
  baseUrl: string;
  model: string;
}

const PROVIDER_OPTIONS = [
  { value: "anthropic", label: "Anthropic" },
  { value: "openai", label: "OpenAI" },
  { value: "openai-compatible", label: "OpenAI Compatible" },
];

const PROVIDER_DEFAULTS: Record<string, string> = {
  anthropic: "https://api.anthropic.com",
  openai: "https://api.openai.com/v1",
  "openai-compatible": "http://localhost:11434/v1",
};

export function SettingsPanel() {
  const [profiles, setProfiles] = useState<LLMProfile[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form] = Form.useForm<FormValues>();
  const [messageApi, contextHolder] = message.useMessage();

  const load = useCallback(async () => {
    try {
      const res = await fetchProfiles();
      if (res.success) setProfiles(res.data || []);
    } catch {
      // Server not available
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function startAdd() {
    setEditingId("__new__");
    form.resetFields();
    form.setFieldsValue({
      provider: "anthropic",
      baseUrl: "https://api.anthropic.com",
    });
  }

  function startEdit(profile: LLMProfile) {
    setEditingId(profile.id);
    form.setFieldsValue({
      label: profile.label,
      provider: profile.provider,
      apiKey: profile.apiKey,
      baseUrl: profile.baseUrl,
      model: profile.model,
    });
  }

  function cancelEdit() {
    setEditingId(null);
    form.resetFields();
  }

  async function handleSave() {
    try {
      const values = await form.validateFields();
      if (editingId === "__new__") {
        await createProfile(values);
        messageApi.success("Profile created");
      } else if (editingId) {
        await updateProfile(editingId, values);
        messageApi.success("Profile updated");
      }
      setEditingId(null);
      form.resetFields();
      await load();
    } catch {
      // Validation failed — Form handles error display
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteProfile(id);
      messageApi.success("Profile deleted");
      if (editingId === id) {
        setEditingId(null);
        form.resetFields();
      }
      await load();
    } catch {
      messageApi.error("Delete failed");
    }
  }

  async function handleSetActive(id: string) {
    try {
      await setActiveProfile(id);
      await load();
    } catch {
      messageApi.error("Failed to switch profile");
    }
  }

  const activeProfile = profiles.find((p) => p.default) || profiles[0];

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      {contextHolder}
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
        <Text
          strong
          style={{
            fontSize: 11,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            color: "#7d8590",
          }}
        >
          LLM 配置
        </Text>
      </div>

      <div style={{ flex: 1, overflow: "auto", padding: 16 }}>
        {/* Profile List */}
        {profiles.length > 0 && (
          <Space orientation="vertical" size={8} style={{ width: "100%", marginBottom: 16 }}>
            {profiles.map((p) => (
              <Card
                key={p.id}
                size="small"
                style={{
                  background:
                    p.id === activeProfile?.id
                      ? "rgba(56, 189, 248, 0.08)"
                      : "rgba(15, 20, 30, 0.7)",
                  borderColor:
                    p.id === activeProfile?.id
                      ? "#38bdf8"
                      : "rgba(56, 189, 248, 0.12)",
                  transition: "all 200ms ease",
                }}
                styles={{ body: { padding: "8px 12px" } }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <Text strong style={{ fontSize: 13 }}>
                      {p.label}
                    </Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: 11 }}>
                      {p.provider} · {p.model}
                    </Text>
                  </div>
                  <Space size={4}>
                    {p.id !== activeProfile?.id ? (
                      <Button size="small" type="link" onClick={() => handleSetActive(p.id)}>
                        启用
                      </Button>
                    ) : (
                      <Tag color="blue" style={{ margin: 0 }}>
                        当前
                      </Tag>
                    )}
                    <Button
                      size="small"
                      type="text"
                      icon={<EditOutlined />}
                      onClick={() => startEdit(p)}
                    />
                    <Popconfirm
                      title="确认删除？"
                      onConfirm={() => handleDelete(p.id)}
                      okText="确认"
                      cancelText="取消"
                    >
                      <Button
                        size="small"
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                      />
                    </Popconfirm>
                  </Space>
                </div>
              </Card>
            ))}
          </Space>
        )}

        {/* Empty state */}
        {profiles.length === 0 && !editingId && (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <Text type="secondary" style={{ fontSize: 12 }}>
                尚未配置任何 LLM 模型
              </Text>
            }
            style={{ marginTop: 32, marginBottom: 16 }}
          >
            <Button type="primary" icon={<PlusOutlined />} onClick={startAdd}>
              添加 Profile
            </Button>
          </Empty>
        )}

        {/* Add button (when profiles exist) */}
        {profiles.length > 0 && !editingId && (
          <Button
            type="dashed"
            block
            icon={<PlusOutlined />}
            onClick={startAdd}
            style={{ borderColor: "rgba(56, 189, 248, 0.25)" }}
          >
            添加 Profile
          </Button>
        )}

        {/* Edit/Create Form */}
        {editingId && (
          <Card
            size="small"
            title={
              <Text strong style={{ fontSize: 13 }}>
                {editingId === "__new__" ? "新建 Profile" : "编辑 Profile"}
              </Text>
            }
            style={{
              borderColor: "#38bdf8",
              background: "rgba(15, 20, 30, 0.7)",
              backdropFilter: "blur(12px)",
              marginTop: editingId !== "__new__" ? 16 : 0,
            }}
          >
            <Form<FormValues>
              form={form}
              layout="vertical"
              size="small"
              onFinish={handleSave}
            >
              <Form.Item
                name="label"
                label="Label"
                rules={[{ required: true, message: "Label is required" }]}
              >
                <Input placeholder="例如：Claude Opus" />
              </Form.Item>

              <Form.Item
                name="provider"
                label="Provider"
                rules={[{ required: true }]}
              >
                <Select
                  options={PROVIDER_OPTIONS}
                  onChange={(value) => {
                    const defaultUrl = PROVIDER_DEFAULTS[value];
                    if (defaultUrl && !form.getFieldValue("baseUrl")) {
                      form.setFieldValue("baseUrl", defaultUrl);
                    }
                  }}
                />
              </Form.Item>

              <Form.Item
                name="apiKey"
                label="API Key"
                rules={[{ required: true, message: "API Key is required" }]}
              >
                <Input.Password
                  placeholder="sk-... 或 ${ENV_VAR}"
                  visibilityToggle={{ visible: false }}
                />
              </Form.Item>

              <Form.Item name="baseUrl" label="Base URL">
                <Input placeholder="https://api.anthropic.com" />
              </Form.Item>

              <Form.Item
                name="model"
                label="Model"
                rules={[{ required: true, message: "Model is required" }]}
              >
                <Input placeholder="claude-opus-4-5" />
              </Form.Item>

              <Space>
                <Button type="primary" htmlType="submit">
                  保存
                </Button>
                <Button onClick={cancelEdit}>取消</Button>
              </Space>
            </Form>
          </Card>
        )}
      </div>
    </div>
  );
}
