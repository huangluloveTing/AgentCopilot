# AgentCopilot

可追踪的知识管理 AI 助手 — 将对话中的知识"沉淀"为结构化文档，落到文件系统中，可浏览、可查找、可追踪。

## 核心能力

- **AI 聊天** — 基于 LangGraph TS 的多轮对话
- **知识沉淀** — AI 自动建议 + 用户主动 `/save` 把知识存为 .md 文档
- **行为记忆** — 跨会话记住用户偏好、工作模式、知识演化轨迹
- **Skills** — 可加载的能力模块 (.md 文件)，与 Claude Code skill 格式对齐
- **Subagent** — 主 Agent 可派生独立子任务，支持绑定不同 LLM Profile

## 技术栈

| 层 | 技术 |
|---|------|
| 桌面壳 | Tauri 2.x (Rust) |
| UI | React 19 + TypeScript + Tailwind + shadcn/ui |
| Agent Server | Hono + Bun (sidecar 进程) |
| Agent 引擎 | LangGraph TS |
| LLM | @anthropic-ai/sdk + openai (多 Profile 支持) |
| 存储 | 文件系统 (.md + frontmatter) + SQLite |
| Markdown 渲染 | unified/remark/rehype |
| 通信 | HTTP REST + SSE (localhost) |

## 架构原则

```
┌──────────────────────────────────────────────────────┐
│              Tauri 2.x 桌面壳                         │
│  ┌────────────────────────────────────────────────┐  │
│  │  React Frontend (WebView) — 纯 UI              │  │
│  │  不持有 API Key，不直接调 LLM                  │  │
│  └──────────────────┬─────────────────────────────┘  │
│                     │ HTTP + SSE (localhost:9527)     │
│  ┌──────────────────┴─────────────────────────────┐  │
│  │  Agent Server (Bun/Hono sidecar)               │  │
│  │  • LangGraph TS • Skill Loader • Subagent      │  │
│  │  • LLM Pool • Memory (SQLite) • Doc Indexer    │  │
│  └────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────┘
```

1. **API Key 不进 WebView** — 所有 LLM 调用在 sidecar 中完成
2. **文件即数据** — 不需要向量库，frontmatter + summary 驱动查找
3. **Skill 和文档用同一机制** — 都是带 frontmatter 的 .md 文件，扫描加载
4. **Subagent 独立上下文** — 不与主 Agent 共享状态，结果聚合
5. **WebView 纯 UI** — 不持有业务逻辑，通过 HTTP+SSE 与 Agent Server 通信

## 项目结构 (monorepo)

```
AgentCopilot/
├── apps/
│   ├── desktop/              # Tauri + React 前端 (@agentcopilot/desktop)
│   │   ├── src/              # React 组件和 hooks
│   │   ├── src-tauri/        # Tauri Rust 壳
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── vite.config.ts
│   │   └── index.html
│   └── server/               # Agent Server (@agentcopilot/server)
│       ├── src/
│       │   ├── index.ts      # Hono 入口
│       │   ├── routes/       # /chat, /documents, /skills, /profiles
│       │   ├── agent/        # LangGraph 图 + 节点 + State
│       │   ├── skills/       # Skill Loader
│       │   ├── subagents/    # Subagent Manager
│       │   ├── memory/       # Memory Manager (SQLite)
│       │   ├── documents/    # Document Indexer
│       │   ├── llm/          # LLM Pool & Adapter
│       │   └── config/       # 配置管理
│       ├── package.json
│       └── tsconfig.json
├── packages/
│   └── shared/               # 共享类型 (@agentcopilot/shared)
│       ├── src/
│       │   ├── types.ts      # LLMProfile, DocFrontmatter, etc.
│       │   └── index.ts
│       └── package.json
├── skills/                   # 内置技能
├── package.json              # Root workspace 配置
├── tsconfig.base.json        # 共享 TS 配置
└── CLAUDE.md
```

## 应用数据目录 (~/.agentcopilot/)

```
~/.agentcopilot/
├── workspace/             # 用户知识库
│   ├── notes/
│   ├── specs/
│   ├── decisions/
│   ├── research/
│   ├── daily/
│   └── INDEX.md           # 自动维护的知识索引
├── skills/
│   ├── builtin/           # 内置技能
│   └── user/              # 用户自定义技能
├── config.yaml            # 应用配置 (含 LLM Profiles)
└── memory.db              # SQLite 行为记忆
```

## 文档格式

所有工作区文档使用统一的 YAML frontmatter：

```markdown
---
id: py-decorator-20250520
title: Python 装饰器深入理解
summary: 装饰器的原理、闭包、带参数装饰器及实际应用场景
type: note
tags: [python, decorator]
created: 2026-05-20T10:30:00+08:00
updated: 2026-05-20T14:00:00+08:00
related: [python-closure]
---
```

查找时扫描所有 .md 文件的 frontmatter，按 summary/tags/title 匹配。

## Skill 格式

与 Claude Code skill 格式对齐：

```markdown
---
name: 代码审查助手
description: 对代码进行系统性审查，输出结构化 review 意见
triggers: [/review, /code-review, 审查代码]
type: builtin
version: 1.0.0
---
# Code Review Skill
...
```

加载时扫描 skills/ 目录，解析 frontmatter，建立触发词→skill 索引。

## LLM Profile 配置

```yaml
# config.yaml
profiles:
  - id: claude-default
    label: "Claude Opus"
    provider: anthropic
    apiKey: ${ANTHROPIC_API_KEY}
    baseUrl: https://api.anthropic.com
    model: claude-opus-4-5
    default: true

  - id: local-qwen
    label: "本地 Qwen"
    provider: openai-compatible
    apiKey: ollama
    baseUrl: http://localhost:11434/v1
    model: qwen3

activeProfile: claude-default
```

支持 Anthropic / OpenAI / OpenAI-compatible 三种 provider。apiKey 支持 `${ENV_VAR}` 引用。

## Agent 图结构 (LangGraph)

```
Router → Chat / SubagentPlan / DocumentOps / SearchFiles / SkillExecute
         ↘  ResponseGenerator → KnowledgeExtractor → 前端
```

- **Router**: 意图分类（对话 / 文档操作 / 子任务 / 搜索 / 技能）
- **Chat**: 多轮对话
- **SubagentPlan + Dispatch**: 拆解任务、派生 Subagent、聚合结果
- **DocumentOps**: 保存、更新、搜索文档
- **SearchFiles**: frontmatter 扫描查找
- **SkillExecute**: 匹配触发词、加载 skill prompt、执行
- **KnowledgeExtractor**: 判断对话是否有可沉淀的知识，生成文档草稿建议
- **ResponseGenerator**: 聚合输出、格式化 SSE 事件

## 关键约束

- 不使用向量数据库 — 文件系统扫描替代
- Agent Server 作为 Tauri sidecar 由 Rust 层管理生命周期
- 代码放在 agent-server/ 目录，前端通过 HTTP+SSE 调用
- 遵循全局 coding-style.md (immutability, small files, error handling)
- 遵循全局 testing.md (TDD, 80%+ 覆盖)
- 遵循全局 security.md (secret management, input validation)

## 运行方式

```bash
# 安装全部依赖
npm install
cd apps/server && bun install

# 一键启动：Tauri + Agent Server + 前端
# Server 由 Tauri Rust 层在 setup 阶段自动拉起，退出时自动关闭
cd apps/desktop && cargo tauri dev

# 前端独立开发 (不启动 Tauri 壳)
cd apps/desktop && npm run dev

# Server 独立开发 (不启动桌面应用)
cd apps/server && bun run dev

# 类型检查所有包
npm run check
```

## 验证

- Agent Server 可独立启动，`/chat` SSE 流正常
- 对话 → AI 建议 → 确认 → 文件落盘 → 目录树可见
- `/save` 命令保存文档
- Skill 触发词匹配并加载
- 多 LLM Profile 配置和切换
- Subagent 并行执行，结果正确聚合
