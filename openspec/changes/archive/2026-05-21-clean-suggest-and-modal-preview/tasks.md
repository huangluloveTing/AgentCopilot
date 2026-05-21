## 1. Server — 剥离 SUGGEST_DOC

- [x] 1.1 graph.ts 在 yield text 时实时过滤 `[SUGGEST_DOC]...[/SUGGEST_DOC]` 块

## 2. 前端 — Suggest 块 fallback 过滤

- [x] 2.1 ChatPanel 中 `stripSuggestBlock()` 在 stream 结束时清理文本

## 3. 前端 — Modal 文档预览

- [x] 3.1 AppShell 选中文档时弹出 antd Modal
- [x] 3.2 PreviewPanel 嵌入 Modal body
- [x] 3.3 右侧面板改为纯设置面板（移除预览 Tab）
- [x] 3.4 关闭 Modal 返回主界面

## 4. 验证

- [x] 4.1 `npm run check` 全部通过
- [x] 4.2 `npm run build` 构建成功
