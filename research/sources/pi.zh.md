# Pi

> **原文标题**：Pi — There are many agent harnesses but this one is yours
> **原文地址**：https://pi.dev
> **作者**：Earendil Inc. 与贡献者（Mario Zechner 主导）
> **发布时间**：2026-02（Hacker News 提交）
> **译文日期**：2026-12-01
> **版权**：原文及配图版权归 Earendil Inc. 所有，本译文仅用于学习与研究

> **译者说明**
>
> 本文是 Pi 的产品落地页，非文章。译文覆盖了页面的全部实质章节（产品定位、安装、功能、刻意不做的功能、参与方式），省略了顶部导航、页脚社交链接与版权条款。页面顶部另有一条站点公告：Pi 1.0 已随 Pi Durable 发布。
>
> 页面中的各项演示均是 asciinema 终端录像（`.cast`），不是静态截图，故未下载为配图；读者需在原页面观看。

---

**有很多 agent harness**  
**但这一款是你自己的**

Pi 是一个极简的 agent harness。让 Pi 适配你的工作流，而不是反过来。

主安装方式（curl）：

```
curl -fsSL https://pi.dev/install.sh | sh
```

其他安装方式：

- PowerShell：`powershell -c "irm https://pi.dev/install.ps1 | iex"`
- npm：`npm install -g --ignore-scripts @earendil-works/pi-coding-agent`
- pnpm：`pnpm add -g --ignore-scripts @earendil-works/pi-coding-agent`
- bun：`bun add -g --ignore-scripts @earendil-works/pi-coding-agent`

## 为什么是 Pi？

Pi 是一个极简的 agent harness。让 Pi 适配你的工作流，而不是反过来。用[扩展](https://github.com/earendil-works/pi/tree/main/packages/coding-agent#extensions)、[技能](https://github.com/earendil-works/pi/tree/main/packages/coding-agent#skills)、[提示词模板](https://github.com/earendil-works/pi/tree/main/packages/coding-agent#prompt-templates)和[主题](https://github.com/earendil-works/pi/tree/main/packages/coding-agent#themes)来定制 Pi。把它们打包成 [Pi 包](https://pi.dev/packages)，通过 npm 或 git 分享。

Pi 自带强大的默认配置，但跳过了子智能体（sub-agents）和计划模式（plan mode）这类功能。让 Pi 帮你构建你想要的东西，或安装一个按你的方式实现的包。

四种模式：交互式、print/JSON、[RPC 与 SDK](https://github.com/earendil-works/pi/tree/main/packages/coding-agent#programmatic-usage)。真实集成案例见 [OpenClaw](https://github.com/OpenClaw/OpenClaw)。

[阅读文档](https://docs.pi.dev/latest)

## 改变 harness，而不是你的工作流

Pi 不是一个封闭的产品。如果你需要某个命令、工具、提供商、工作流或界面调整，直接让 Pi 帮你建。它会在运行中定制自己。

让 Pi 就地改造自身，按 `/reload`，然后继续干活。如果你觉得别人也会用得上你做的东西，分享出去。

## 15+ 提供商，数百个模型

Anthropic、OpenAI、Google、Azure、Bedrock、Mistral、Groq、Cerebras、xAI、Hugging Face、Kimi For Coding、MiniMax、NVIDIA、OpenRouter、Ollama 等。通过 API key 或 OAuth 认证。

会话中用 `/model` 或 `Ctrl+L` 切换模型。用 `Ctrl+P` 在你收藏的模型之间轮换。

通过 [models.json](https://github.com/earendil-works/pi/tree/main/packages/coding-agent/docs/models.md) 或[扩展](https://github.com/earendil-works/pi/tree/main/packages/coding-agent/docs/custom-provider.md)添加自定义提供商与模型。

## 树状、可分享的历史

会话以树的形式存储。用 `/tree` 跳到任意先前节点并从那里继续。所有分支都保存在同一个文件里。可以按消息类型过滤，也可以给条目加书签。

用 `/export` 导出为 HTML，或用 `/share` 上传到 GitHub gist，得到一个可渲染的分享链接。[示例会话](https://pi.dev/session/#0ea51497613daf7e1de28ee99950b074)。

## 上下文工程

Pi 的[极简系统提示词](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/src/core/system-prompt.ts)与可扩展性，让你能做真正的上下文工程。控制什么进入上下文窗口、以及如何管理它。

**AGENTS.md：** 项目指令，启动时从 `~/.pi/agent/`、各级父目录和当前目录加载。

**SYSTEM.md：** 按项目替换或追加默认系统提示词。

**压缩（Compaction）：** 接近上下文上限时自动摘要较早的消息。可通过[扩展](https://github.com/earendil-works/pi/tree/main/packages/coding-agent/examples/extensions/custom-compaction.ts)完全自定义：实现按主题压缩、代码感知的摘要，或换用别的摘要模型。

**技能（Skills）：** 带指令与工具的能力包，按需加载。渐进式披露，同时不会击穿提示词缓存。见[技能](https://github.com/earendil-works/pi/tree/main/packages/coding-agent#skills)。

**提示词模板：** 以 Markdown 文件形式存放的可复用提示词。输入 `/name` 展开。见[提示词模板](https://github.com/earendil-works/pi/tree/main/packages/coding-agent#prompt-templates)。

**动态上下文：** [扩展](https://github.com/earendil-works/pi/tree/main/packages/coding-agent#extensions)可以在每一轮之前注入消息、过滤消息历史、实现 RAG，或构建长期记忆。

## 引导或跟进

智能体工作时你可以继续提交消息。`Enter` 发送一条引导（steering）消息（在当前工具执行完后送达，并中断其余工具）。`Alt+Enter` 发送一条跟进（follow-up）消息（等智能体完成后处理）。

## 四种模式

**交互式：** 完整的 TUI 体验。

**Print/JSON：** 脚本用 `pi -p "query"`，事件流用 `--mode json`。

**RPC：** 基于 stdin/stdout 的 JSON 协议，供非 Node 环境集成。见 [docs/rpc.md](https://github.com/earendil-works/pi/tree/main/packages/coding-agent/docs/rpc.md)。

**SDK：** 把 Pi 嵌入你的应用。真实案例见 [OpenClaw](https://github.com/OpenClaw/OpenClaw)。

## 原语，而非功能

别的智能体内置的功能，你可以自己构建。扩展是 TypeScript 模块，可访问工具、命令、快捷键、事件和完整的 TUI。

[子智能体](https://github.com/earendil-works/pi/tree/main/packages/coding-agent/examples/extensions/subagent/)、[计划模式](https://github.com/earendil-works/pi/tree/main/packages/coding-agent/examples/extensions/plan-mode/)、[权限门](https://github.com/earendil-works/pi/tree/main/packages/coding-agent/examples/extensions/permission-gate.ts)、[路径保护](https://github.com/earendil-works/pi/tree/main/packages/coding-agent/examples/extensions/protected-paths.ts)、[SSH 执行](https://github.com/earendil-works/pi/tree/main/packages/coding-agent/examples/extensions/ssh.ts)、[沙箱](https://github.com/earendil-works/pi/tree/main/packages/coding-agent/examples/extensions/sandbox/)、MCP 集成（与内置 MCP 并存，仍然支持）、自定义编辑器、状态栏、浮层。

不想自己写？让 Pi 替你写。或者安装一个按你的方式实现的[包](https://pi.dev/packages)。见 [50+ 示例](https://github.com/earendil-works/pi/tree/main/packages/coding-agent/examples/extensions/)。

把扩展、技能、提示词和主题打包成包。从 npm 或 git 安装：

```
$ pi install npm:@foo/pi-tools
$ pi install git:github.com/badlogic/pi-doom
```

[浏览包](https://pi.dev/packages)

## 我们没有构建的东西

Pi 高度可扩展，因此不必规定你的工作流。别的工具内置的功能，可以用[扩展](https://github.com/earendil-works/pi/tree/main/packages/coding-agent#extensions)、[技能](https://github.com/earendil-works/pi/tree/main/packages/coding-agent#skills)构建，或从第三方 [Pi 包](https://pi.dev/packages)安装。这让核心保持精简，同时让你把 Pi 塑造成适合自己工作方式的样子。

[阅读博客文章](https://mariozechner.at/posts/2025-11-30-pi-coding-agent/)

### ~~不内置 MCP~~ 现在有了 MCP + Codemode

MCP 已内置，Codemode 让智能体可以在 JavaScript 沙箱里组合工具调用。MCP 扩展也仍然支持。[我们为什么改了主意](https://earendil.com/posts/you-said-no-mcp/)

### 没有子智能体

通过 tmux 派生 Pi 实例，或用[扩展](https://github.com/earendil-works/pi/tree/main/packages/coding-agent#extensions)自己构建，或安装一个按你方式实现的包。

### 没有权限弹窗

在容器里运行，或用[扩展](https://github.com/earendil-works/pi/tree/main/packages/coding-agent#extensions)构建符合你环境与安全要求的确认流程。

### 没有计划模式

把计划写进文件，或用[扩展](https://github.com/earendil-works/pi/tree/main/packages/coding-agent#extensions)构建，或安装一个包。

### 没有内置待办

用 TODO.md 文件，或用[扩展](https://github.com/earendil-works/pi/tree/main/packages/coding-agent#extensions)自己构建。

### 没有后台 bash

用 tmux。完整可观测，可直接交互。

## 参与 Pi

### 问题反馈

bug 与功能需求提到 [GitHub](https://github.com/earendil-works/pi/issues)。

### Discord

[社区服务器](https://discord.com/invite/nKXTsAcmbT)，讨论与分享。

### 文档

[阅读文档](https://docs.pi.dev/latest)，或浏览 [GitHub 源码](https://github.com/earendil-works/pi/tree/main/packages/coding-agent/docs)。

---

*译注：页面以 MIT 许可证发布。文中「harness」按本仓库术语表保留不译；「原语，而非功能」一节里的 primitives 指可被组合的最小构建单元。*
