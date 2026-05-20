---
name: 代码审查助手
description: 对代码进行系统性审查，输出结构化 review 意见
triggers: [/review, /code-review, 审查代码, review 代码]
type: builtin
version: 1.0.0
---

# 代码审查助手

## 行为
1. 读取用户指定的文件或代码片段
2. 按以下维度审查：
   - 安全性：XSS、注入、密钥泄露
   - 性能：不必要的重渲染、大循环
   - 可读性：命名、嵌套深度、函数长度
   - 错误处理：边界情况、异常覆盖
   - 可维护性：重复代码、模块耦合
3. 输出结构化 review 报告

## 输出格式
### Critical — 必须修复的安全或逻辑问题
### High — 可能导致 bug 的问题
### Medium — 代码质量改进
### Low — 风格建议
