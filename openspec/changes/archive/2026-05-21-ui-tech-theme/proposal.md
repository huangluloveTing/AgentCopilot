## Why

当前 UI 使用朴素的暗色主题，视觉扁平，缺乏能体现 AI 工具"科技感"的细节。作为一款面向开发者的智能知识管理工具，视觉风格应当更有未来感，提升使用体验和专业感。

## What Changes

- 全局暗色科技风 CSS 变量替换：深色背景 + 青蓝渐变强调色
- 面板增加毛玻璃效果 (backdrop-filter blur)
- 输入框、按钮、卡片增加 hover 时的发光边框 (box-shadow glow)
- 选中/激活态使用渐变色描边替代纯色
- 添加微交互动画：hover 过渡、消息气泡淡入、按钮脉冲
- 背景增加细微网格纹理
- 优化字体层级和间距

## Capabilities

### New Capabilities

- `tech-theme-system`: 全局科技风 CSS 变量体系和毛玻璃面板
- `glow-interactions`: 发光边框、渐变激活态、hover 微动画

### Modified Capabilities

<!-- None — no behavioral changes, visual only -->

## Impact

- `apps/desktop/src/index.css` — CSS 变量替换 + 新增动画和纹理
- `apps/desktop/src/components/**/*.tsx` — Tailwind 类名微调以适配新变量
- 不影响 Agent Server 和 Tauri Rust 层
