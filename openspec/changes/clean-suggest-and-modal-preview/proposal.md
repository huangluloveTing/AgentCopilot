## Why

当前 AI 回复中的 `[SUGGEST_DOC]...[/SUGGEST_DOC]` 标记块会原样显示在聊天气泡中，影响阅读体验。文档预览使用右侧面板固定区域，占用空间且需要手动切换 Tab。改为 Modal 弹窗预览，更自然。

## What Changes

- Server 端解析 `[SUGGEST_DOC]` 后从回复文本中移除标记块
- 文档预览从右侧面板内嵌改为 antd Modal 弹窗
- 点击文档树中的文档弹出 Modal，点击 AI 建议确认保存后弹出预览 Modal

## Capabilities

### New Capabilities

- `suggest-stripping`: 聊天气泡中移除 `[SUGGEST_DOC]` 标记块
- `modal-doc-preview`: 文档预览通过 antd Modal 弹窗实现
