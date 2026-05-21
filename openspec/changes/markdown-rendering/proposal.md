## Why

当前聊天消息和文档预览都是纯文本 (`whitespace: pre-wrap`)，不支持 Markdown 渲染。AI 回复中的代码块、标题、列表、链接等全部显示为原始 Markdown 语法，严重影响可读性和使用体验。

## What Changes

- 安装 `react-markdown` + `remark-gfm` + `react-syntax-highlighter`
- 聊天消息气泡中渲染 Markdown（代码块、标题、列表、链接等）
- 文档预览面板渲染 Markdown
- AI 建议保存的确认卡片中预览区域也渲染 Markdown

## Capabilities

### New Capabilities

- `chat-markdown`: 聊天消息气泡渲染 Markdown 格式
- `document-markdown-preview`: 文档预览面板渲染 Markdown 格式

## Impact

- `apps/desktop/package.json` — 新增 react-markdown, remark-gfm, react-syntax-highlighter
- `apps/desktop/src/components/chat/ChatPanel.tsx` — 消息内容使用 Markdown 组件渲染
- `apps/desktop/src/components/chat/ConfirmCard.tsx` — 预览区域渲染 Markdown
- `apps/desktop/src/components/documents/PreviewPanel.tsx` — 文档内容使用 Markdown 渲染
