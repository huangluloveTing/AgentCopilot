## Why

当前 LLM Profile 配置藏在右侧面板的"设置"Tab 中，且仅展示配置示例，没有交互式的增删改界面。如果用户未配置任何 Profile，聊天界面会静默失败或返回晦涩的错误 — 用户不知道哪里出了问题。需要一个独立的、交互式的 LLM 配置页面，并在未配置时主动引导用户。

## What Changes

- 右侧"设置"Tab 改为功能完整的 LLM Profile 管理页面：增、删、改、设为默认、实时切换
- 聊天面板在发送消息时检测：若无可用 Profile，返回提示消息"尚未配置 LLM，请在设置中添加"并引导点击
- Agent Server `/chat` 端点在没有 active profile 时返回明确的错误信息
- 移除配置示例展示，改为真实的交互式表单
- **BREAKING**: 无

## Capabilities

### New Capabilities

- `llm-profile-crud`: LLM Profile 的创建、编辑、删除、设为默认、实时切换
- `profile-gating`: 聊天面板在无 Profile 时的拦截提示和引导

### Modified Capabilities

<!-- None -->

## Impact

- `apps/desktop/src/components/settings/SettingsPanel.tsx` — 从静态展示重写为交互式 CRUD
- `apps/desktop/src/components/chat/ChatPanel.tsx` — 发送前检测 Profile，无配置时展示引导
- `apps/server/src/llm/index.ts` — `/profiles` 路由支持完整的 CRUD 操作
- `~/.agentcopilot/config.yaml` — 前端直接写入（通过 Tauri fs API）
