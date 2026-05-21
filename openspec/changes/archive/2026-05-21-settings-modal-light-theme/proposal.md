## Why

当前 LLM 配置占用右侧 400px 固定面板，大部分时间不需要。改为设置按钮 + Modal 弹窗，释放右侧空间。同时整体主题偏暗，改为明亮风格更清爽。

## What Changes

- 聊天面板 header 右侧添加设置齿轮按钮，点击打开 Modal
- SettingsPanel 嵌入 Modal 中
- 移除右侧面板（两栏布局：左侧边栏 + 中间聊天区）
- antd ConfigProvider 从 `darkAlgorithm` 改为 `defaultAlgorithm`（亮色主题）
- 更新 CSS 变量适配亮色主题

## Capabilities

### New Capabilities

- `settings-modal`: LLM 配置通过 header 齿轮按钮 + Modal 弹窗
- `light-theme`: antd 亮色主题 + 自定义 token 保持青蓝科技风
