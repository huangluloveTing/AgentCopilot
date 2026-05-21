## Context

当前使用 `whitespace: pre-wrap` + `<p>` 渲染消息和文档。需要替换为 Markdown 渲染器。

## Goals / Non-Goals

**Goals:**
- 聊天消息和文档预览中正确渲染 Markdown
- 代码块带语法高亮
- 适配 antd 暗色主题

**Non-Goals:**
- 不支持 HTML 标签渲染（安全考虑）
- 不添加 Markdown 编辑器

## Decisions

### 1. 库选择：react-markdown + remark-gfm + react-syntax-highlighter

- **react-markdown**: 最流行的 React Markdown 渲染器，组件化、安全
- **remark-gfm**: GitHub Flavored Markdown 插件（表格、删除线、任务列表）
- **react-syntax-highlighter**: 代码语法高亮，支持暗色主题

### 2. 共享 Markdown 组件

抽取一个 `MarkdownRenderer` 组件，在 ChatPanel、ConfirmCard、PreviewPanel 中复用。统一配置 remark-gfm 插件和语法高亮。

### 3. 主题适配

`react-syntax-highlighter` 使用 `oneDark` 主题，与 antd 暗色算法背景协调。

## Risks / Trade-offs

- react-markdown bundle ~50KB → 可接受
- 长消息渲染性能 → 消息气泡有 max-width 限制，无问题
