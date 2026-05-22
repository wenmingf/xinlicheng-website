---
name: commit
description: 分析 staged 变更，生成规范提交信息并执行提交
---

# 提交信息生成

## 流程

1. 运行 `git diff --staged` 查看暂存变更
2. 运行 `git status` 查看文件状态
3. 根据变更内容生成规范的提交信息
4. 执行 `git commit -m "message"`

## 提交信息规范

格式：`<type>: <简短描述>`

类型：

- `feat` — 新功能
- `fix` — 修复 bug
- `style` — 样式/UI 变更
- `refactor` — 重构
- `docs` — 文档变更
- `chore` — 构建/工具变更

示例：

- `feat: 添加案例展示板块`
- `fix: 修复移动端导航菜单遮挡问题`
- `style: 调整 Hero 板块留白和字号`
