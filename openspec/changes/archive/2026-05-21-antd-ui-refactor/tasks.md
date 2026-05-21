## 1. 依赖安装与主题配置

- [x] 1.1 安装 antd + @ant-design/icons
- [x] 1.2 App.tsx 包裹 ConfigProvider，配置 darkAlgorithm + 自定义 token
- [x] 1.3 精简 index.css，移除被 antd 替代的变量和工具类，保留网格纹理和动画

## 2. 布局重构

- [x] 2.1 AppShell 改为 antd Layout + Sider + Content
- [x] 2.2 面板边框和背景色通过 ConfigProvider token 控制

## 3. 聊天面板重构

- [x] 3.1 输入框改为 Input.TextArea
- [x] 3.2 发送按钮改为 Button type="primary"
- [x] 3.3 消息气泡使用 antd Typography + 自定义容器 + 渐变背景

## 4. 文档面板重构

- [x] 4.1 DocumentTree 使用 Input.Search + Tag + Empty
- [x] 4.2 PreviewPanel 使用 Typography.Title + Paragraph

## 5. 设置面板重构

- [x] 5.1 Profile 列表使用 Card 组件
- [x] 5.2 创建/编辑表单改为 antd Form + Form.Item + Input + Select
- [x] 5.3 删除确认改为 Popconfirm
- [x] 5.4 空状态改为 Empty 组件

## 6. 确认卡片重构

- [x] 6.1 ConfirmCard 改为 antd Card + Button + Tag

## 7. 验证

- [x] 7.1 `npm run check` 全部通过
- [x] 7.2 `npm run build` Vite 构建成功
- [x] 7.3 视觉检查：三栏布局、消息发送、设置表单、删除确认
