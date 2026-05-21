## Context

当前 memory.db 已有 `sessions` 和 `conversation_turns` 表的基本 schema。需要完善为线程系统。

## Goals / Non-Goals

**Goals:**
- 多线程会话，线程间消息隔离
- 线程列表 + 切换 + 新建 + 删除
- 刷新/重启后线程和消息完整保留
- 新线程自动用第一条用户消息做标题

**Non-Goals:**
- 线程搜索（后续迭代）
- 线程导出/导入

## Decisions

### 1. 存储：SQLite

扩展 memory.db 现有 schema：

```sql
threads (id, title, created_at, updated_at)
messages (id, thread_id, role, content, created_at)
```

### 2. LangGraph Checkpointer

使用已有的 SQLite checkpointer，每个线程独立 thread_id。切换线程时重新创建 LangGraph 图实例，从该 thread 的消息历史恢复状态。

### 3. API 设计

- `GET /threads` → 线程列表
- `POST /threads` → 创建线程（title 可选，自动生成）
- `DELETE /threads/:id` → 删除线程及消息
- `POST /chat` 增加 `threadId` 字段
- `GET /threads/:id/messages` → 加载线程消息

### 4. UI 布局

左侧面板改为 Tab 切换：
- **会话** Tab：线程列表 + 新建按钮
- **知识库** Tab：文档树（现有）

ChatPanel 顶部显示当前线程标题。

### 5. 标题生成

创建线程时不强制输入标题。发送第一条消息后，用 LLM 或简单规则（截取前 30 字）自动生成标题。

## Risks / Trade-offs

- 消息量增长 → SQLite 足够，定期清理后续迭代
- 线程切换时状态管理 → 每个线程独立 LangGraph StateGraph 实例
