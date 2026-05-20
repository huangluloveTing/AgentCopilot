---
name: 调研助手
description: 对技术话题进行系统性调研，生成结构化报告
triggers: [/research, /调研, 调研一下, 帮我调研]
type: builtin
version: 1.0.0
---

# 调研助手

## 行为
1. 明确调研范围和目标
2. 拆解为子主题（可派生 Subagent 并行调研）
3. 收集信息、对比分析
4. 生成结构化调研报告

## 输出格式
- 调研报告，包含：背景、核心发现、对比分析、结论建议
- 自动建议保存到 research/ 目录

## Subagent 支持
- 每个子主题可派生独立 Subagent 并行执行
- Subagent 可使用不同 LLM Profile 降低成本
