# Claude Code 常规必须扩展 — 参考手册

## 概述

Claude Code 提供 **6 类扩展机制**，按重要程度从高到低排列。

---

## 一、MCP 服务器（Model Context Protocol）⭐ 最重要

MCP 是 Claude Code 的核心扩展协议，通过接入外部 MCP 服务器，可以给 Claude 增加自定义工具、数据源和提示模板。

### 1.1 配置位置

| 级别 | 路径 | 作用范围 |
|------|------|----------|
| 全局用户级 | `~/.claude/settings.json` → `mcpServers` | 所有项目 |
| 项目级 | `.claude/settings.local.json` → `mcpServers` | 当前项目 |
| 企业级 | 由管理员统一分发 | 团队共享 |

### 1.2 常规必须安装的 MCP 服务器

| MCP 服务器 | 用途 | 优先级 | 安装方式 |
|------------|------|--------|----------|
| **filesystem** | 增强文件系统操作 | 必须 | npx stdio |
| **git** | Git 仓库操作 | 必须 | npx stdio |
| **github** | GitHub API 集成 | 推荐 | npx stdio |
| **postgres / sqlite** | 数据库直连查询 | 按需 | npx stdio |
| **brave-search** | 增强网络搜索 | 按需 | npx stdio |
| **puppeteer** | 浏览器自动化 | 按需 | npx stdio |

### 1.3 配置示例

```json
{
  "mcpServers": {
    "filesystem": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@anthropic/mcp-server-filesystem", "."]
    },
    "github": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@anthropic/mcp-server-github"]
    }
  }
}
```

> filesystem 和 git 的能力大部分已被 Claude Code 内置工具覆盖。MCP 版本用于需要更细粒度控制的场景。

---

## 二、Hooks（钩子）⭐ 自动化基石

### 2.1 可用事件类型

| 事件 | 触发时机 | 典型用途 |
|------|----------|----------|
| `PreToolUse` | 工具执行前 | 敏感操作拦截、参数校验 |
| `PostToolUse` | 工具执行后 | 自动格式化、日志记录 |
| `Notification` | 长任务完成 | 桌面通知 |
| `Stop` | Agent 会话结束 | 操作摘要、清理 |
| `PrePromptSubmit` | 用户输入提交前 | 输入增强、上下文注入 |
| `SessionStart` | 会话开始 | 环境初始化、状态恢复 |

### 2.2 常规必须安装的 Hooks

| Hook | 事件 | 用途 | 优先级 |
|------|------|------|--------|
| 代码自动格式化 | PostToolUse | Edit/Write 后自动运行 Prettier | 必须 |
| 桌面通知 | Notification | 长任务完成时推送系统通知 | 必须 |
| 敏感操作确认 | PreToolUse | 拦截危险命令 | 必须 |
| 会话摘要记录 | Stop | 自动记录每次会话做了什么 | 推荐 |

---

## 三、Skills（技能）

存放于 `.claude/skills/`，通过 `/skill-name` 调用。

| Skill | 用途 | 优先级 |
|-------|------|--------|
| review | 代码审查，输出问题和建议 | 必须 |
| commit | 生成规范提交信息并提交 | 必须 |
| security-review | 安全审计 | 推荐 |
| simplify | 代码质量和可复用性审查 | 推荐 |

> review、security-review、simplify 已有内置版本。

---

## 四、自定义 Agent

存放于 `.claude/agents/`，用于封装复杂工作流。

| Agent | 职责 | 优先级 |
|-------|------|--------|
| code-reviewer | 独立代码审查（安全/性能/可维护性） | 推荐 |
| test-generator | 为指定模块生成高质量测试 | 按需 |

---

## 五、Commands（自定义斜杠命令）

存放于 `.claude/commands/`，轻量快捷操作。

| 命令 | 内容 | 优先级 |
|------|------|--------|
| /lint | 运行项目 lint 工具 | 推荐 |
| /fmt | 运行项目 formatter | 推荐 |

---

## 六、Settings（权限与环境变量）

```json
{
  "permissions": {
    "allow": [
      "Glob(*)", "Grep(*)", "Read(*)",
      "WebFetch(*)", "WebSearch(*)",
      "Bash(git:*)", "Bash(npm:*)", "Bash(node:*)",
      "Bash(ls:*)", "Bash(cd:*)", "Bash(npx:*)",
      "Agent(*)", "Skill(*)"
    ],
    "deny": [
      "Bash(rm -rf:*)",
      "Bash(git push --force:*)",
      "Bash(curl:* | sh)", "Bash(wget:* | sh)"
    ]
  }
}
```
