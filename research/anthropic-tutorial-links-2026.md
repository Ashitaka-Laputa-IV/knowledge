# Anthropic 教程怎么找：从第一次 API 调用到 Agent（2026-12 版）

> 调研日期：2026-12-01
> 链接检查：本文列出的官方文档、GitHub 仓库和课程页均在本机实际请求过，返回 200；课程时长取自课程页 JSON-LD 的 `courseWorkload`。
> 快照：GitHub star 数、课程数量会漂移。

## 先说人话

Anthropic 的教程并不缺，缺的是一张「先看哪个、后看哪个」的地图。

这篇不是教程，是一份**教程索引**，回答四个问题：

- 只想调一次 LLM，最短路径是什么；
- 想把 Claude API 用进项目，官方文档该按什么顺序读；
- 想做 RAG / Agent / MCP，哪些是必读、哪些可以先跳过；
- 中文学习者有哪些官方中文页面。

**一句话：先跑通 20 行 Python，再按「Messages → 流式 → 工具 → 评估」补，不要一上来啃 Agent SDK。**

---

## TL;DR（30 秒版）

- **官方文档有简体中文版。** 入口是 `https://platform.claude.com/docs/zh-CN/`，本次抽查的 20 多个核心页面都有中文版。
- **最系统的免费课：** Claude Academy 的 [Building with the Claude API](https://academy.claude.com/courses/building-with-the-claude-api)，约 9 小时，覆盖 prompting、tool use、RAG、agents、MCP 和生产实践。
- **想边写代码边学：** [anthropics/courses](https://github.com/anthropics/courses) 的 5 门 notebook 课，免费、可离线跑；但仓库已于 2026-08-28 归档，不再更新。
- **想看可复制的代码：** [claude-cookbooks](https://github.com/anthropics/claude-cookbooks)；想直接跑完整应用：[claude-quickstarts](https://github.com/anthropics/claude-quickstarts)。
- **最容易混的四个东西：** Client SDK、Claude Code CLI、Agent SDK、Managed Agents。先用错工具，后面全是弯路。
- **中文学习者的组合：** 官方中文文档打底 + 英文课程/notebook 练手 + 本仓库的译文补背景。

---

## 0. 先分清四个东西

这是官方 Agent SDK 文档里的对照表，我按「你想做什么」重排了：

| 你想做什么 | 用哪个 | 入口 |
| --- | --- | --- |
| 在自己的 Python / TypeScript 代码里直接调 Claude API | **Client SDK** | [SDK 总览](https://platform.claude.com/docs/zh-CN/cli-sdks-libraries/overview) |
| 在终端里让 Claude 读代码、改文件、跑命令 | **Claude Code CLI** | [Claude Code 快速入门](https://code.claude.com/docs/zh-CN/quickstart) |
| 把 Claude Code 的 agent 能力嵌进自己的程序 | **Agent SDK** | [Agent SDK 概览](https://code.claude.com/docs/zh-CN/agent-sdk/overview) |
| 让 Anthropic 托管 agent，自己只调 API | **Managed Agents** | [Managed Agents 概览](https://platform.claude.com/docs/en/managed-agents/overview) |

一句话区分：

- **Client SDK** 只负责「发请求、收回复」，工具循环要你自己写；
- **Agent SDK** 自带 Claude Code 的 agent loop、内置工具、权限、会话和 hooks；
- **Claude Code CLI** 是给人用的终端界面，不是库；
- **Managed Agents** 是 Anthropic 帮你跑 agent，适合不想自己运维沙箱的场景。

大多数「如何调用 LLM」的教程，指的是第一行：Client SDK。

---

## 1. 三条路线，先选一条

### 路线 A：只想学会调用 LLM

适合：做后端 / 脚本 / 小工具，暂时不做 agent。

1. [Claude 快速入门](https://platform.claude.com/docs/zh-CN/get-started)（cURL 和 SDK 都有）
2. [Python SDK](https://platform.claude.com/docs/zh-CN/cli-sdks-libraries/sdks/python) 或 [TypeScript SDK](https://platform.claude.com/docs/zh-CN/cli-sdks-libraries/sdks/typescript)
3. [使用 Messages API](https://platform.claude.com/docs/zh-CN/build-with-claude/working-with-messages)
4. [流式传输消息](https://platform.claude.com/docs/zh-CN/build-with-claude/streaming)
5. [工具使用](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/overview)

### 路线 B：想做 RAG / Agent

在路线 A 之后加：

1. [教程：构建一个使用工具的智能体](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/build-a-tool-using-agent)（从一个工具调用走到完整 agent loop）
2. [Claude Cookbooks](https://github.com/anthropics/claude-cookbooks) 里的 RAG、tool use、patterns
3. [定义成功标准并构建评估](https://platform.claude.com/docs/zh-CN/test-and-evaluate/develop-tests)
4. [MCP 入门](https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro)

### 路线 C：只想用 Claude Code 写代码

1. [Claude Code 快速入门](https://code.claude.com/docs/zh-CN/quickstart)
2. Claude Academy 的 [Claude Code 101](https://academy.claude.com/courses/claude-code-101)（约 1 小时 21 分）
3. [Claude Code in action](https://academy.claude.com/courses/claude-code-in-action)（约 58 分钟）
4. [Claude Code 最佳实践](https://code.claude.com/docs/zh-CN/best-practices)

---

## 2. 最小可运行例子

官方快速入门里的 Python 版本，跑通它只需要一个 API key：

```bash
pip install anthropic
```

```python
import anthropic

client = anthropic.Anthropic()

message = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1000,
    messages=[
        {
            "role": "user",
            "content": "What should I search for to find the latest developments in renewable energy?",
        }
    ],
)

for block in message.content:
    if block.type == "text":
        print(block.text)
```

`anthropic.Anthropic()` 默认读环境变量 `ANTHROPIC_API_KEY`。

跑通之后，按这个顺序加东西，不要跳：

| 步骤 | 加什么 | 对应文档 |
| --- | --- | --- |
| 1 | system prompt、多轮对话 | [使用 Messages API](https://platform.claude.com/docs/zh-CN/build-with-claude/working-with-messages) |
| 2 | 流式输出 | [流式传输消息](https://platform.claude.com/docs/zh-CN/build-with-claude/streaming) |
| 3 | 工具调用 | [工具使用](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/overview) |
| 4 | 结构化输出 | [结构化输出](https://platform.claude.com/docs/zh-CN/build-with-claude/structured-outputs) |
| 5 | 省钱：提示缓存 | [提示缓存](https://platform.claude.com/docs/zh-CN/build-with-claude/prompt-caching) |
| 6 | 算 token / 控成本 | [令牌计数](https://platform.claude.com/docs/zh-CN/build-with-claude/token-counting) |
| 7 | 评估效果 | [构建评估](https://platform.claude.com/docs/zh-CN/test-and-evaluate/develop-tests) |

---

## 3. 官方文档：核心页面清单

中文入口：`https://platform.claude.com/docs/zh-CN/`。下面每一行的中文版都在 2026-12-01 实际打开过。

| 主题 | 中文版 | 英文版 |
| --- | --- | --- |
| 文档首页 | [文档](https://platform.claude.com/docs/zh-CN/home) | [Documentation](https://platform.claude.com/docs/en/home) |
| Claude 简介 | [Claude 简介](https://platform.claude.com/docs/zh-CN/intro) | [Intro to Claude](https://platform.claude.com/docs/en/intro) |
| 快速入门 | [Claude 快速入门](https://platform.claude.com/docs/zh-CN/get-started) | [Get started](https://platform.claude.com/docs/en/get-started) |
| 获取 API key | [获取您的 Claude API 密钥](https://platform.claude.com/docs/zh-CN/get-api-key) | [Get your API key](https://platform.claude.com/docs/en/get-api-key) |
| 模型总览 | [模型概览](https://platform.claude.com/docs/zh-CN/models/overview) | [Models overview](https://platform.claude.com/docs/en/models/overview) |
| 选择模型 | [选择合适的模型](https://platform.claude.com/docs/zh-CN/about-claude/models/choosing-a-model) | [Choosing a model](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model) |
| 定价 | [定价](https://platform.claude.com/docs/zh-CN/about-claude/pricing) | [Pricing](https://platform.claude.com/docs/en/about-claude/pricing) |
| API 总览 | [API 概述](https://platform.claude.com/docs/zh-CN/api/overview) | [API overview](https://platform.claude.com/docs/en/api/overview) |
| Messages API | [使用 Messages API](https://platform.claude.com/docs/zh-CN/build-with-claude/working-with-messages) | [Using the Messages API](https://platform.claude.com/docs/en/build-with-claude/working-with-messages) |
| 流式输出 | [流式传输消息](https://platform.claude.com/docs/zh-CN/build-with-claude/streaming) | [Streaming messages](https://platform.claude.com/docs/en/build-with-claude/streaming) |
| Token 计数 | [令牌计数](https://platform.claude.com/docs/zh-CN/build-with-claude/token-counting) | [Token counting](https://platform.claude.com/docs/en/build-with-claude/token-counting) |
| 提示缓存 | [提示缓存](https://platform.claude.com/docs/zh-CN/build-with-claude/prompt-caching) | [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) |
| 图片输入 | [视觉](https://platform.claude.com/docs/zh-CN/build-with-claude/vision) | [Vision](https://platform.claude.com/docs/en/build-with-claude/vision) |
| PDF 输入 | [PDF 支持](https://platform.claude.com/docs/zh-CN/build-with-claude/pdf-support) | [PDF support](https://platform.claude.com/docs/en/build-with-claude/pdf-support) |
| 工具使用总览 | [使用 Claude 进行工具使用](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/overview) | [Tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview) |
| 工具 agent 教程 | [教程：构建一个使用工具的智能体](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/build-a-tool-using-agent) | [Build a tool-using agent](https://platform.claude.com/docs/en/agents-and-tools/tool-use/build-a-tool-using-agent) |
| 结构化输出 | [结构化输出](https://platform.claude.com/docs/zh-CN/build-with-claude/structured-outputs) | [Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs) |
| 思考 / reasoning | [思考](https://platform.claude.com/docs/zh-CN/build-with-claude/thinking) | [Thinking](https://platform.claude.com/docs/en/build-with-claude/thinking) |
| 批处理 | [批处理](https://platform.claude.com/docs/zh-CN/build-with-claude/batch-processing) | [Batch processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing) |
| Files API | [Files API](https://platform.claude.com/docs/zh-CN/build-with-claude/files) | [Files API](https://platform.claude.com/docs/en/build-with-claude/files) |
| Agent Skills | [Agent Skills](https://platform.claude.com/docs/zh-CN/agents-and-tools/agent-skills/overview) | [Agent Skills](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview) |
| MCP 连接器 | [MCP 连接器](https://platform.claude.com/docs/zh-CN/agents-and-tools/mcp-connector) | [MCP connector](https://platform.claude.com/docs/en/agents-and-tools/mcp-connector) |
| 提示工程 | [提示工程概述](https://platform.claude.com/docs/zh-CN/build-with-claude/prompt-engineering/overview) | [Prompt engineering](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview) |
| 提示最佳实践 | [提示最佳实践](https://platform.claude.com/docs/zh-CN/build-with-claude/prompt-engineering/claude-prompting-best-practices) | [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) |
| 评估 | [定义成功标准并构建评估](https://platform.claude.com/docs/zh-CN/test-and-evaluate/develop-tests) | [Define success criteria and build evaluations](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests) |

另外两个值得单独收的页面：

- [Claude API 使用入门](https://platform.claude.com/docs/zh-CN/claude_api_primer)：一页纸讲完模型 ID、Messages、图片、thinking、tool use、错误处理，是给「会写代码但没写过 Claude」的人最快的总览。
- [Claude API skill](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/claude-api-skill)：给编码 agent 用的技能，装上后 agent 能查这套文档。

---

## 4. SDK：7 种语言，别只盯着 Python

官方 Client SDK 覆盖 7 种语言。文档页都能打开，GitHub 仓库也都在维护。

| 语言 | 文档 | 仓库 |
| --- | --- | --- |
| Python | [Python SDK](https://platform.claude.com/docs/zh-CN/cli-sdks-libraries/sdks/python) | [anthropic-sdk-python](https://github.com/anthropics/anthropic-sdk-python) |
| TypeScript | [TypeScript SDK](https://platform.claude.com/docs/zh-CN/cli-sdks-libraries/sdks/typescript) | [anthropic-sdk-typescript](https://github.com/anthropics/anthropic-sdk-typescript) |
| Go | [Go SDK](https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/go) | [anthropic-sdk-go](https://github.com/anthropics/anthropic-sdk-go) |
| Java | [Java SDK](https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/java) | [anthropic-sdk-java](https://github.com/anthropics/anthropic-sdk-java) |
| PHP | [PHP SDK](https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/php) | [anthropic-sdk-php](https://github.com/anthropics/anthropic-sdk-php) |
| Ruby | [Ruby SDK](https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/ruby) | [anthropic-sdk-ruby](https://github.com/anthropics/anthropic-sdk-ruby) |
| C# | [C# SDK](https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/csharp) | [anthropic-sdk-csharp](https://github.com/anthropics/anthropic-sdk-csharp) |

补充：

- **Python SDK 要求 Python 3.10+**，支持同步、异步、流式，以及 Bedrock / Vertex 等接入方式。
- **TypeScript SDK 要求 TypeScript 5.0+**；默认禁用浏览器环境，避免把 API key 暴露到前端。
- 从 OpenAI SDK 迁过来，看 [OpenAI SDK 兼容性](https://platform.claude.com/docs/zh-CN/cli-sdks-libraries/libraries/openai-sdk)。
- 想在 shell 里直接发请求，看 [`ant` CLI 快速入门](https://platform.claude.com/docs/zh-CN/cli-sdks-libraries/cli/quickstart)。

### Agent SDK

如果你要的是「Claude Code 作为一个库」，不是「自己写 tool loop」：

| 语言 | 文档 | 仓库 |
| --- | --- | --- |
| Python | [Agent SDK 概览](https://code.claude.com/docs/zh-CN/agent-sdk/overview) | [claude-agent-sdk-python](https://github.com/anthropics/claude-agent-sdk-python) |
| TypeScript | [Agent SDK 概览](https://code.claude.com/docs/zh-CN/agent-sdk/overview) | [claude-agent-sdk-typescript](https://github.com/anthropics/claude-agent-sdk-typescript) |

Agent SDK 自带内置工具、权限、会话、hooks、subagents、MCP。代价是你被绑在 Claude Code 的运行方式上；只是想调模型，用 Client SDK 更轻。

---

## 5. Claude Academy：官方免费课程

入口：[academy.claude.com/courses](https://academy.claude.com/courses)。目前列出的 29 门课里，和开发者直接相关的有这些：

| 课程 | 时长 | 内容 | 适合谁 |
| --- | ---: | --- | --- |
| [Building with the Claude API](https://academy.claude.com/courses/building-with-the-claude-api) | 9h02m | prompting、tool use、RAG、agents、MCP、生产模式 | 想系统学 API 的人，首选 |
| [Claude Platform 101](https://academy.claude.com/courses/claude-platform-101) | 1h23m | 从第一次 API 调用开始，把 Claude 接进产品 | 完全没调过 API |
| [Claude Code 101](https://academy.claude.com/courses/claude-code-101) | 1h21m | 在代码库上使用 Claude Code | 刚开始用 CLI |
| [Claude Code in action](https://academy.claude.com/courses/claude-code-in-action) | 58m | 长会话、steering、自动化、验证 | 已会用，想跑长任务 |
| [Introduction to Model Context Protocol](https://academy.claude.com/courses/introduction-to-model-context-protocol) | 1h04m | 用 Python SDK 从零写 MCP server / client | 想做 MCP |
| [Model Context Protocol: Advanced topics](https://academy.claude.com/courses/model-context-protocol-advanced-topics) | 1h21m | sampling、notifications、roots | 已写过 MCP |
| [Tool use with the Messages API](https://academy.claude.com/courses/tool-use-with-the-messages-api) | 1h29m | 让工具调用可靠、低延迟、便宜 | 工具调用已跑通 |
| [Introduction to agent skills](https://academy.claude.com/courses/introduction-to-agent-skills) | 58m | 用 skills 固化团队标准 | 用 Claude Code 团队协作 |
| [Introduction to subagents](https://academy.claude.com/courses/introduction-to-subagents) | 40m | 子 agent、独立上下文、摘要回传 | 多 agent 工作流 |
| [Introduction to evals](https://academy.claude.com/courses/introduction-to-evals) | 1h00m | 在自己的数据上建小评估 | 要选模型 / 改 prompt |
| [Claude with Amazon Bedrock](https://academy.claude.com/courses/claude-with-amazon-bedrock) | 8h03m | Bedrock 上的 Claude | AWS 用户 |
| [Claude on Google Cloud](https://academy.claude.com/courses/claude-with-google-cloud-s-vertex-ai) | 8h41m | Vertex AI 上的 Claude | GCP 用户 |

说明：

- 这些课程页面都标了 `isAccessibleForFree: true`，即免费；部分课程可能要求登录后学习。
- 课程语言是英文，没有找到官方中文字幕。
- 时长来自页面 JSON-LD，可能随课程更新变化。
- 旧的 `anthropic.skilljar.com` 仍然能打开，但官方入口现在走 `academy.claude.com`。

---

## 6. GitHub 上的官方教程仓库

| 仓库 | 是什么 | 状态（2026-12-01） |
| --- | --- | --- |
| [anthropics/courses](https://github.com/anthropics/courses) | 5 门 notebook 课：API 基础、提示工程、真实场景提示、评估、工具使用 | 23,369 star；**已归档**（2026-08-28），可读但不再更新 |
| [anthropics/prompt-eng-interactive-tutorial](https://github.com/anthropics/prompt-eng-interactive-tutorial) | 交互式提示工程教程，有 Jupyter 和 Google Sheets 两条路径 | 活跃 |
| [anthropics/claude-cookbooks](https://github.com/anthropics/claude-cookbooks) | 可复制的 notebook / recipe：RAG、工具、多模态、评估、成本优化、Agent SDK | 55,495 star；活跃 |
| [anthropics/claude-quickstarts](https://github.com/anthropics/claude-quickstarts) | 可直接跑的应用模板：客服、财务分析、computer use、browser use | 21,817 star；活跃 |
| [anthropics/claude-agent-sdk-python](https://github.com/anthropics/claude-agent-sdk-python) | Agent SDK 的 Python 实现 | 活跃 |
| [anthropics/claude-agent-sdk-typescript](https://github.com/anthropics/claude-agent-sdk-typescript) | Agent SDK 的 TypeScript 实现 | 活跃 |

### courses 仓库的 5 门课，按官方建议顺序

1. **Anthropic API fundamentals**：`01_getting_started` → `02_messages_format` → `03_models` → `04_parameters` → `05_Streaming` → `06_vision`。
2. **Prompt engineering interactive tutorial**：分 Anthropic 直连和 Amazon Bedrock 两个版本。
3. **Real world prompting**：从提示技巧走到医疗、通话摘要、客服等真实 prompt。
4. **Prompt evaluations**：代码评分、模型评分、Prompt Foo 自定义 grader。
5. **Tool use**：从第一个简单工具，到结构化输出、完整工作流、`tool_choice`、多工具聊天机器人。

这套材料适合「照着 notebook 跑一遍」，不适合当参考手册。仓库归档不影响阅读，但里面的模型名和 SDK 用法可能停留在归档时的版本。

### claude-cookbooks 从哪进

不用全看，按目录挑：

- `capabilities/`：分类、RAG、摘要；
- `tool_use/`：工具调用和客服 agent；
- `multimodal/`：图片、PDF；
- `patterns/`：常见应用模式；
- `evals/`：评估；
- `claude_agent_sdk/`：Agent SDK 示例；
- `cost_optimization/`、`latency_optimization/`：上线后才需要。

---

## 7. MCP：单独一条线

MCP 不是「调用 LLM」的必需品，但它是 Anthropic 生态里最容易越学越乱的一块。建议单独按这条线走：

1. [什么是 MCP](https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro)
2. [架构总览](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture)
3. [理解 MCP servers](https://modelcontextprotocol.io/docs/2026-07-28/learn/server-concepts)
4. [理解 MCP clients](https://modelcontextprotocol.io/docs/2026-07-28/learn/client-concepts)
5. [构建一个 MCP server](https://modelcontextprotocol.io/docs/2026-07-28/develop/build-server)
6. [构建一个 MCP client](https://modelcontextprotocol.io/docs/2026-07-28/develop/build-client)（本仓库有译文：[Build an MCP client (中译)](sources/mcp-build-client.zh.md)）
7. Claude Academy 的 [Introduction to Model Context Protocol](https://academy.claude.com/courses/introduction-to-model-context-protocol)

MCP 文档 URL 带版本号（当前是 `2026-07-28`）。收藏时建议收藏 `https://modelcontextprotocol.io/llms.txt`，它列出当前版本的完整页面，避免收藏到过期版本。

---

## 8. 第三方课程：可以作为补充，不要当主线

| 课程 | 平台 | 说明 |
| --- | --- | --- |
| [Claude Code: A Highly Agentic Coding Assistant](https://www.deeplearning.ai/courses/claude-code-a-highly-agentic-coding-assistant) | DeepLearning.AI | 与 Anthropic 合作，讲师来自 Anthropic；以 Claude Code 实战为主 |
| [MCP: Build Rich-Context AI Apps with Anthropic](https://www.deeplearning.ai/courses/mcp-build-rich-context-ai-apps-with-anthropic) | DeepLearning.AI | 用 MCP 给应用接外部上下文 |
| [Agent Skills with Anthropic](https://www.deeplearning.ai/courses/agent-skills-with-anthropic) | DeepLearning.AI | 给 Claude Code 写 skills |
| [Building toward Computer Use with Anthropic](https://www.deeplearning.ai/courses/building-toward-computer-use-with-anthropic) | DeepLearning.AI | computer use 方向 |
| [Claude Code Essentials](https://www.freecodecamp.org/news/claude-code-essentials/) | freeCodeCamp | 2026-03-23 发布，Andrew Brown 主讲，长视频，覆盖安装、会话管理、成本监控、Bedrock / Vertex |

判断标准：

- 第三方课程适合「看别人怎么组织一个项目」，不适合查参数；
- 参数、模型名、SDK 用法以官方文档为准；
- 2026 年的课程如果还在用旧模型名，不代表内容错，但代码要改。

---

## 9. 官方设计文档：跑通之后再读

这些不是 API 教程，但决定了你写出来的 agent 好不好用。建议在能跑通工具调用之后再读：

| 文章 | 为什么读 |
| --- | --- |
| [Building effective agents](https://www.anthropic.com/research/building-effective-agents)（本仓库有译文：[Building effective agents (中译)](sources/anthropic-building-effective-agents.zh.md)） | 什么时候该用 workflow，什么时候才需要 agent |
| [Writing effective tools for agents](https://www.anthropic.com/research/writing-tools-for-agents) | 工具描述怎么写，模型才不容易调错 |
| [Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) | 上下文窗口里该放什么、不该放什么 |
| [How we built our multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system) | 多 agent 的真实工程代价 |
| [Claude Code 最佳实践](https://code.claude.com/docs/zh-CN/best-practices) | 用 Claude Code 的具体习惯 |

本仓库还有几篇相关译文，可以配合看：

- [基础工作流 (中译)](sources/anthropic-cookbook-basic-workflows.zh.md)
- [Tool use 文档 (中译)](sources/anthropic-tool-use-docs.zh.md)
- [构建 MCP 客户端 (中译)](sources/mcp-build-client.zh.md)

---

## 10. 一个不贪多的四周路线

| 时间 | 做什么 | 对应链接 |
| --- | --- | --- |
| 第 1 天 | 拿 API key，跑通 20 行 Python | [快速入门](https://platform.claude.com/docs/zh-CN/get-started) |
| 第 2 天 | 加 system prompt、多轮、流式 | [Messages API](https://platform.claude.com/docs/zh-CN/build-with-claude/working-with-messages)、[流式](https://platform.claude.com/docs/zh-CN/build-with-claude/streaming) |
| 第 3 天 | 写第一个工具调用 | [工具使用](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/overview) |
| 第 4–5 天 | 跟着官方教程做一个完整 agent | [Build a tool-using agent](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/build-a-tool-using-agent) |
| 第 1 周 | 过一遍 Academy 的 API 课 | [Building with the Claude API](https://academy.claude.com/courses/building-with-the-claude-api) |
| 第 2 周 | 提示工程 + 评估 | [提示工程](https://platform.claude.com/docs/zh-CN/build-with-claude/prompt-engineering/overview)、[评估](https://platform.claude.com/docs/zh-CN/test-and-evaluate/develop-tests) |
| 第 3 周 | RAG / cookbook / MCP | [Cookbooks](https://github.com/anthropics/claude-cookbooks)、[MCP 入门](https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro) |
| 第 4 周 | 选一个方向：Claude Code 或 Agent SDK | [Claude Code](https://code.claude.com/docs/zh-CN/quickstart)、[Agent SDK](https://code.claude.com/docs/zh-CN/agent-sdk/overview) |

如果只有两天：第 1 天跑通快速入门 + Messages + 流式；第 2 天做工具调用。其余都可以后补。

---

## 11. 踩过的坑

1. **旧文档路径会跳到不可用页。** 在本机访问 `platform.claude.com/docs/en/getting-started` 和 `docs.claude.com/en/docs/get-started` 都被重定向到 `claude.com/app-unavailable-in-region`；改用 `platform.claude.com/docs/en/get-started` 正常。收藏时用新路径。
2. **`docs.claude.com` 和 `platform.claude.com` 混用。** 前者会跳到后者；以 `platform.claude.com/docs` 为准。
3. **`anthropic.com/engineering/*` 现在会跳到 `anthropic.com/research/*`。** 旧链接还能用，但收藏会多一跳。
4. **`anthropics/anthropic-cookbook` 已改名 `claude-cookbooks`。** 旧仓库地址会 301 到新地址。
5. **`anthropics/courses` 已归档。** 它仍然是很好的免费 notebook 教材，但不要期待它跟进新模型；系统学习优先看 Claude Academy。
6. **`anthropic.skilljar.com` 是旧课程域名。** 仍能打开，但官方现在的入口是 `academy.claude.com`。
7. **示例里的模型 ID 会过期。** 本文代码用的是官方快速入门当前的 `claude-opus-5-5`；自己写代码前先看[模型概览](https://platform.claude.com/docs/zh-CN/models/overview)。
8. **中文版不是「每页都有」。** 本次抽查的核心页面都有中文；SDK 的 Go / Java / PHP / Ruby / C# 页面目前只有英文标题。遇到没翻译的页面，把 URL 里的 `/zh-CN/` 换成 `/en/`。
9. **Claude Academy 课程是英文。** 没有找到官方中文字幕；中文学习者可以「中文文档打底 + 英文课程练手」。
10. **不要把 Agent SDK 当 Client SDK 用。** 只是想调模型却引入 Agent SDK，会多背一套会话、权限和内置工具的复杂度。

---

## 12. 参考链接

官方文档：

- [Claude Platform Docs（中文）](https://platform.claude.com/docs/zh-CN/home)
- [Claude Platform Docs（英文）](https://platform.claude.com/docs/en/home)
- [Claude Code Docs（中文）](https://code.claude.com/docs/zh-CN/overview)
- [Claude Code Docs（英文）](https://code.claude.com/docs/en/overview)
- [API 文档索引 llms.txt](https://platform.claude.com/llms.txt)：给人和 agent 用的全站目录

官方课程与仓库：

- [Claude Academy](https://academy.claude.com/courses)
- [anthropics/courses](https://github.com/anthropics/courses)
- [anthropics/prompt-eng-interactive-tutorial](https://github.com/anthropics/prompt-eng-interactive-tutorial)
- [anthropics/claude-cookbooks](https://github.com/anthropics/claude-cookbooks)
- [anthropics/claude-quickstarts](https://github.com/anthropics/claude-quickstarts)

第三方：

- [DeepLearning.AI Claude Code 课程](https://www.deeplearning.ai/courses/claude-code-a-highly-agentic-coding-assistant)
- [freeCodeCamp Claude Code Essentials](https://www.freecodecamp.org/news/claude-code-essentials/)

> 所有链接访问日期：2026-12-01。star 数、课程时长、模型 ID 均为当日快照。
