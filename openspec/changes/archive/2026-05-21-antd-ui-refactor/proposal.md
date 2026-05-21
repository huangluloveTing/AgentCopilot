## Why

当前 UI 使用手写的 Tailwind 类 + CSS 变量，随着功能增长维护成本上升。使用 antd 组件库可以：统一交互模式、减少自定义 CSS、利用内置暗色主题、获得开箱即用的可访问性支持。antd 5.x 的 Design Token 系统可以精细控制科技风配色。

## What Changes

- 安装 antd 5.x + @ant-design/icons
- 使用 antd ConfigProvider 配置全局暗色科技风主题
- 布局：antd Layout + Sider + Content 替代手写 flex 布局
- 组件替换：Button, Input.TextArea, Card, Tag, Select, Form, Popconfirm, Empty, Typography
- 设置页使用 antd Form 替代手写表单
- 保留关键 CSS 动画（fadeInUp, slideIn）作为辅助
- 移除大部分自定义 CSS 变量和工具类

## Capabilities

### New Capabilities

- `antd-theme-config`: antd ConfigProvider 暗色科技风主题配置
- `antd-component-migration`: 各组件迁移到 antd 对应组件

### Modified Capabilities

<!-- None — functional behavior unchanged -->

## Impact

- `apps/desktop/src/index.css` — 移除大部分自定义 CSS，保留动画和网格纹理
- `apps/desktop/src/App.tsx` — 包裹 ConfigProvider
- `apps/desktop/src/components/layout/AppShell.tsx` — antd Layout
- `apps/desktop/src/components/chat/ChatPanel.tsx` — antd Button, Input.TextArea, Typography
- `apps/desktop/src/components/chat/ConfirmCard.tsx` — antd Card, Tag
- `apps/desktop/src/components/settings/SettingsPanel.tsx` — antd Form, Card, Popconfirm, Select
- `apps/desktop/src/components/documents/DocumentTree.tsx` — antd Typography, Tag
- `apps/desktop/src/components/documents/PreviewPanel.tsx` — antd Typography, Tag
- `apps/desktop/package.json` — 新增 antd, @ant-design/icons 依赖
