## 1. Server — 线程 API + 持久化

- [x] 1.1 扩展 SQLite schema：threads + messages 表
- [x] 1.2 实现 GET /threads, POST /threads, DELETE /threads/:id
- [x] 1.3 GET /threads/:id/messages 加载线程消息
- [x] 1.4 POST /chat 增加 threadId，消息存入该线程
- [x] 1.5 首条消息自动生成线程标题

## 2. 前端 — 线程列表 UI

- [x] 2.1 左侧面板改为 Tab 切换（会话 / 知识库）
- [x] 2.2 ThreadList 组件：线程列表 + 新建按钮 + 删除
- [x] 2.3 点击线程切换，加载历史消息
- [x] 2.4 新建线程自动聚焦输入框

## 3. 前端 — ChatPanel 适配

- [x] 3.1 ChatPanel 接受 threadId，发送消息时带上
- [x] 3.2 线程切换时重置消息列表并加载历史
- [x] 3.3 聊天气泡顶部显示线程标题

## 4. 验证

- [x] 4.1 `npm run check` 全部通过
- [x] 4.2 新建线程 → 发送消息 → 切换线程 → 历史消息保留
- [x] 4.3 刷新页面 → 线程和消息完整恢复
- [x] 4.4 删除线程 → 确认 → 切换到下一线程
