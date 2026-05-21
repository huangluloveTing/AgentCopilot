## Context

当前 LLM 配置通过 `~/.agentcopilot/config.yaml` 文件管理，前端仅能读取展示，无法写入。用户必须手动编辑 YAML 文件才能添加或修改 Profile。这与桌面应用的体验不匹配——用户期望在 UI 中完成所有配置。

Agent Server 暴露了 `/profiles` 端点（GET + POST active），但缺少完整的 CRUD。前端 `SettingsPanel` 只展示配置示例而不是交互式表单。

## Goals / Non-Goals

**Goals:**
- 前端独立设置页面（右侧 Tab），完整的 Profile 增/删/改/切换
- 聊天面板在无 Profile 时拦截并引导用户去配置
- Agent Server `/profiles` 支持完整 CRUD（create, read, update, delete, set-active）

**Non-Goals:**
- API Key 的安全加密存储（目前支持环境变量引用 `${VAR}`，明文存 YAML）
- Profile 的导入/导出
- 多用户支持

## Decisions

### 1. 配置读写方式：通过 Tauri fs API 直接操作 YAML

Agent Server 已经能读写 `config.yaml`。前端通过 Agent Server 的 `/profiles` API 进行间接操作，而不是直接通过 Tauri fs 写文件。这保持了 Server 作为唯一配置管理者的角色。

**选择**: 前端 → Server API → config.yaml
**替代方案**: 前端 → Tauri invoke → Rust fs → config.yaml（绕过 Server，引入不一致）

### 2. Profile Gating 位置：ChatPanel 发送前 + Server 端双重检查

前端 ChatPanel 在发送消息前检查是否有可用 Profile，无则显示引导消息（不调用 Server）。Server 端 `/chat` 也检查，防止直接 API 调用绕过前端。

**选择**: 两端都检查
**替代方案**: 仅前端检查（直接 API 调用者可绕过）

### 3. Profile 存储格式保持 YAML

不引入新的存储机制，继续使用 `~/.agentcopilot/config.yaml`。这使得用户仍可以手动编辑。

## Risks / Trade-offs

- API Key 明文存储 → 后续版本可通过系统 Keychain 加密
- YAML 手动编辑与 UI 操作的并发 → Server 每次都读取最新文件，无缓存
- 删除当前 active Profile → 自动切换到下一个可用 Profile
