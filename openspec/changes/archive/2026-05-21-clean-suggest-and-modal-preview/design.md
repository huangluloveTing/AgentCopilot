## Context

Server 端在 stream 中直接透传 LLM 原始输出（含 `[SUGGEST_DOC]`），前端将完整文本渲染到聊天气泡。需要在两处处理：
1. Server 端 yield text 时过滤掉 suggest 块
2. 前端渲染前也做一次 fallback 过滤

文档预览当前在右侧面板内嵌渲染。改为 Modal 后：DocumentTree 点击 → AppShell 弹出 Modal → PreviewPanel 渲染在 Modal body 中。

## Decisions

### 1. Suggest 块剥离：Server 端实时过滤 + 前端 fallback

Server 在 stream 过程中缓存文本，检测到 `[SUGGEST_DOC]` 开始标记时停止 yield text，检测到 `[/SUGGEST_DOC]` 结束标记后恢复。同时前端 `MarkdownRenderer` 渲染前用正则做 fallback 清理。

### 2. Modal 预览

使用 antd Modal 组件，`open` 由 AppShell 的 `selectedDoc` 控制。Modal body 渲染 PreviewPanel 组件。`onCancel` 关闭 Modal。

### 3. 右侧面板保留

设置 Tab 保留，预览 Tab 改为空状态提示"点击文档列表中的文件进行预览"。
