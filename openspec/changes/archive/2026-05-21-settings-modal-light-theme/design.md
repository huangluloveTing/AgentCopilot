## Context

当前布局：三栏（知识库 260px + 聊天 flex + 设置 400px）。设置面板改成 Modal 后，释放 400px 右侧空间，两栏即可。

## Goals / Non-Goals

**Goals:**
- 设置齿轮按钮在聊天 header 右侧
- Modal 打开占 600px 宽，内容滚动
- 亮色主题，背景白色，青蓝色强调
- 保留网格纹理（调整为亮色适配）

**Non-Goals:**
- 不添加主题切换（仅亮色）

## Decisions

### 1. 布局：两栏

```
┌──────────────┬──────────────────────────────┐
│ 左侧 260px   │  中间聊天区 (flex)             │
│ 会话/知识库   │                               │
│              │  header: 标题 + [齿轮⚙]       │
│              │                               │
│              │  消息列表                     │
│              │                               │
│              │  输入框                       │
└──────────────┴──────────────────────────────┘
```

### 2. 主题 token

```tsx
{
  algorithm: theme.defaultAlgorithm,
  token: {
    colorPrimary: '#38bdf8',
    colorBgBase: '#ffffff',
    colorBgContainer: '#f8fafc',
    colorBorder: '#e2e8f0',
    borderRadius: 8,
    colorText: '#1e293b',
    colorTextSecondary: '#64748b',
  }
}
```

### 3. Settings Modal

antd Modal，600px 宽，由 AppShell 管理 open/close 状态。ChatPanel header 右侧齿轮按钮触发。
