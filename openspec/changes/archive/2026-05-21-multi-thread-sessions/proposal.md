## Why

当前只有单一会话，消息在刷新后丢失。用户需要：多话题并行讨论（技术调研、代码审查、文档生成各一线程），会话历史持久化到本地，随时切换继续对话。

## What Changes

- Server 新增 `/threads` CRUD API（创建、列表、删除、重命名）
- SQLite 存储 threads 表 + messages 表，每条消息绑定 thread_id
- LangGraph checkpointer 按 thread_id 隔离状态
- 左侧面板新增线程列表（Tab 切换：知识库 / 会话）
- 支持新建线程、切换线程、删除线程、自动生成标题
- 线程消息在切换时自动加载

## Capabilities

### New Capabilities

- `thread-crud`: 线程的创建、列表、删除、重命名 API
- `thread-persistence`: SQLite 持久化线程消息 + LangGraph 状态
- `thread-ui`: 前端线程列表、切换、新建、删除交互
