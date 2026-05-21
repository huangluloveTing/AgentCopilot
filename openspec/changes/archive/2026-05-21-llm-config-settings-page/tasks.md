## 1. Agent Server — Profile CRUD API

- [x] 1.1 实现 POST /profiles (create)，支持 Anthropic / OpenAI / OpenAI-compatible
- [x] 1.2 实现 PUT /profiles/:id (update)
- [x] 1.3 实现 DELETE /profiles/:id (delete)，删除 active profile 时自动切换
- [x] 1.4 实现 POST /profiles/active (set-active) 已存在，验证功能正确
- [x] 1.5 /chat 端点无 active profile 时返回明确的 SSE error 事件

## 2. 前端 — Profile CRUD 设置页面

- [x] 2.1 重写 SettingsPanel 为交互式表单：Profile 列表 + 添加/编辑/删除按钮
- [x] 2.2 实现创建表单：label, provider 下拉, apiKey, baseUrl, model
- [x] 2.3 实现编辑模式：点击 Profile 进入编辑态，保留取消能力
- [x] 2.4 实现删除：确认弹窗，处理 active profile 删除的切换逻辑
- [x] 2.5 实现快速切换 active profile（当前高亮，点击切换）
- [x] 2.6 Provider 切换时调整表单默认值（baseUrl 预设）

## 3. 前端 — Profile Gating

- [x] 3.1 ChatPanel 发送消息前检查 Profile 是否存在
- [x] 3.2 无 Profile 时展示引导气泡："尚未配置 LLM 模型，请在设置中添加"
- [x] 3.3 引导气泡可点击，切换到右侧 Settings Tab
- [x] 3.4 配置 Profile 后自动解除拦截，正常发送

## 4. 验证

- [x] 4.1 `npm run check` 全部通过
- [x] 4.2 手动测试：无 Profile 时发消息 → 显示引导，点击跳转设置
- [x] 4.3 手动测试：创建 Profile → 保存 → 列表中出现 → 切回聊天可发送
- [x] 4.4 手动测试：编辑、删除、切换 Profile 均正常工作
- [x] 4.5 手动测试：删除最后一个 Profile → 聊天恢复拦截
