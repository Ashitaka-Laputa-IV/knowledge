# DeepSeek Harness

> **原文标题**：DeepSeek Harness
> **原文地址**：https://deepseek.com/harness/en/
> **作者**：DeepSeek
> **发布时间**：2026-08-13（开发者预览）
> **译文日期**：2026-12-01
> **版权**：原文及配图版权归 DeepSeek 所有，本译文仅用于学习与研究

> **译者说明**
>
> 本文是一份产品落地页，非技术文章。译文只保留实质内容（产品定位、能力、开发者体验），省略了导航栏、页脚、语言切换、微信二维码与法律条款链接。页面中的对话区是产品内置演示，此处按原样转写为对话记录。

---

## 开箱即用。就是现在。

日常任务、编码，或打造你自己的 harness——一切从这里开始。

DeepSeek Harness 现已在全球进入公开预览（public preview），并且开源；它提供可组合的插件，用来扩展智能体能做的事。

[下载桌面版](https://deepseek.com/en/download/)

---

### 产品界面演示

工作区侧栏包含：新建会话（New Session）、插件（Plugins）、自动化（Automation）、工作区（Workspace）、默认工作区（Default workspace）。

会话列表：与 DeepSeek Harness 见面、Q3 总结幻灯片、评审准备、销售报告、数据分析、DSH 插件开发。

对话内容：

> **用户**：能介绍一下你自己吗？
>
> *（思考了一会儿）*
>
> **DeepSeek Harness**：我是 DeepSeek Harness，一个来自 DeepSeek 的开源 harness，构建在 [Cordis](https://github.com/cordiverse/cordis) 的「一切皆插件」架构之上。你可以把我当作桌面应用运行，也可以从代码启动 Web UI。
>
> 我可以帮忙处理：
>
> 1. **日常工作**——整理文件、分析数据、起草文档、制作幻灯片。
> 2. **编码**——探索代码仓库、修复 bug、构建功能、运行测试。
> 3. **调研**——查找信息、核实事实、标注来源。
> 4. **后台任务**——运行脚本、批量处理文件、跟踪进度。
> 5. **插件**——添加插件，或按你的工作流自己构建插件。
>
> 还有更多……

输入框提示语：`描述你想构建的东西，/ 命令，@ 文件或会话`

状态栏：`Workspace Write`、`DeepSeek-V41-Flash High`

---

## 扩展能力。按你的方式工作。

### 一切皆插件

安装插件，或在「Creator mode」（创建者模式）中通过对话创建插件，以此扩展工具、技能与界面。

![DeepSeek Harness 插件管理器，显示官方插件与「添加插件」操作](https://deepseek.com/harness/images/feat-plugins-en.webp)

### 完成各类任务

整理文档、分析电子表格、编写代码。直接预览结果，并通过对话继续打磨。

### 适配你的工作流

随时启动任务，也可以按计划运行周期性工作。随时掌握进度，需要时深入查看工具调用的细节。

### 开发者工具

检查执行轨迹（trace）与详细运行时信息，排查工具调用和任务执行中的问题。

![DeepSeek Harness 轨迹视图，显示时间线、工具调用与执行详情](https://deepseek.com/harness/images/feat-trace-en.webp)

## 开发者体验

### 一条命令开始

安装 Node.js，然后用 npx 启动 Web UI。

```
$ npx @deepseek-ai/dsh web
```

### 从源码安装

克隆完整源码，并按仓库中的安装说明操作。

```
$ git clone https://github.com/deepseek-ai/deepseek-harness
```

## 加入 DSH 插件生态

DeepSeek Harness 目前处于预览阶段，核心插件与 API 仍在演进。我们邀请全球用户与开发者，通过开源、可复用、可组合的基础设施，一起探索智能的边界。

- [GitHub 仓库](https://github.com/deepseek-ai/deepseek-harness)
- [开发者文档](https://deepseek-harness.github.io/deepseek-harness/en/guide/quickstart)
- [社区插件](https://github.com/topics/dsh-plugin)
- [Cordis 论文](https://arxiv.org/abs/2608.25512)

---

*译注：页面底部标注为「Open source · MIT · © 2026 DeepSeek」。DSH 即 DeepSeek Harness 的缩写，页面在多处直接使用该缩写。*
