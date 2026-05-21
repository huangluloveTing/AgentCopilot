## Context

当前使用 6 个 CSS 变量定义主题 (`--color-bg`, `--color-surface`, `--color-border`, `--color-text`, `--color-text-muted`, `--color-accent`)，配合 Tailwind v4 的工具类。组件直接引用这些变量。

改造策略：**只替换变量值 + 补充新变量 + 少量组件类名调整**，不重写 UI 结构。

## Goals / Non-Goals

**Goals:**
- 深色科技风配色：深蓝黑底 + 青蓝 (cyan-blue) 渐变强调色
- 毛玻璃面板效果
- hover/focus 发光边框
- 消息气泡淡入动画
- 背景网格纹理

**Non-Goals:**
- 不引入新的 UI 库或组件框架
- 不改变布局结构
- 不添加主题切换（仅暗色）

## Decisions

### 1. 配色方案

```
背景: #0a0e14 → #0d1117 (深蓝黑)
面板: rgba(15, 20, 30, 0.7) — 半透明毛玻璃
边框: rgba(56, 189, 248, 0.15) — 青蓝半透明
文字: #e6edf3
弱文字: #7d8590
强调色: #38bdf8 → #0ea5e9 (青蓝渐变)
强调色-亮: #7dd3fc
强调色-辉光: rgba(56, 189, 248, 0.4)
```

### 2. 毛玻璃效果

面板容器添加 `backdrop-filter: blur(12px)` + 半透明背景。Tailwind 不支持 backdrop-filter 的工具类，需要用 CSS 变量或自定义类。

### 3. 发光边框

使用 `box-shadow` 替代 `border-color` 实现 hover 发光：
```css
.element:focus-within {
  box-shadow: 0 0 0 1px var(--color-accent-glow);
}
```

### 4. 背景纹理

使用 CSS `background-image` 绘制细微网格：
```css
background-image:
  linear-gradient(rgba(56,189,248,0.03) 1px, transparent 1px),
  linear-gradient(90deg, rgba(56,189,248,0.03) 1px, transparent 1px);
background-size: 40px 40px;
```

### 5. 微动画

- 消息气泡：`@keyframes fadeInUp` — translateY(8px) → 0, opacity 0 → 1
- 确认卡片：`@keyframes slideIn` — scale(0.95) → 1
- 按钮 hover：transition-all duration-200

## Risks / Trade-offs

- 毛玻璃效果在低性能机器上可能有渲染延迟 → 保持 blur 半径为 12px，性能影响小
- 网格纹理可能分散注意力 → 使用极低透明度 (3%)
