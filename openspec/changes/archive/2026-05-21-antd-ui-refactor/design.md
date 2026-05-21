## Context

当前 UI 完全手写，使用 Tailwind v4 + CSS 变量 + 自定义动画。antd 5.x 提供完整的 Design Token 系统 (CSS-in-JS)，可以通过 ConfigProvider 的 `theme` 属性精细控制每个组件的样式。

## Goals / Non-Goals

**Goals:**
- 全局使用 antd 组件（Button, Input, Card, Layout 等）
- antd 暗色主题 + 自定义 token 匹配现有科技风配色
- 减少自定义 CSS 至最低（动画 + 网格纹理）
- 保持所有现有功能不变

**Non-Goals:**
- 不使用 antd ProLayout 等重型布局
- 不引入状态管理库

## Decisions

### 1. 主题配置 (ConfigProvider)

```tsx
<ConfigProvider
  theme={{
    algorithm: theme.darkAlgorithm,
    token: {
      colorPrimary: '#38bdf8',
      colorBgBase: '#0a0e14',
      colorBgContainer: 'rgba(15, 20, 30, 0.7)',
      colorBorder: 'rgba(56, 189, 248, 0.12)',
      borderRadius: 8,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto',
    },
  }}
>
```

### 2. 布局方案

使用 antd Layout 组件，但不使用其内置的 header/sider 触发按钮：

```
<Layout style={{ height: '100vh' }}>
  <Layout.Sider width={260} theme="dark">文档树</Layout.Sider>
  <Layout.Content>聊天面板</Layout.Content>
  <Layout.Sider width={400} theme="dark">预览/设置</Layout.Sider>
</Layout>
```

### 3. 组件映射

| 当前 | antd |
|------|------|
| `<textarea>` | `<Input.TextArea>` |
| `<button>` | `<Button>` |
| 自定义卡片 | `<Card>` |
| 手动表单 | `<Form>` + `<Form.Item>` |
| `<select>` | `<Select>` |
| `<input>` | `<Input>` |
| 自定义确认 | `<Popconfirm>` |
| 空状态 | `<Empty>` |
| 标签 | `<Tag>` |
| 标题/正文 | `<Typography.Title>` `<Typography.Text>` |

### 4. 保留的自定义 CSS

- `@keyframes fadeInUp, slideIn` — antd 不提供这些入场动画
- `background-image: linear-gradient(...)` 网格纹理 — 纯视觉效果
- `backdrop-filter: blur` 毛玻璃 — 通过 ConfigProvider token 设置 colorBgContainer

## Risks / Trade-offs

- antd bundle 较大 (~200KB+) → 桌面应用网络开销可忽略
- antd darkAlgorithm 可能与现有配色不完全匹配 → 通过 token 覆盖微调
- 部分 Tailwind 类需逐组件替换 → 工作量较大但风险低
