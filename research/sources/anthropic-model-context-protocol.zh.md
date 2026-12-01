# 推出模型上下文协议（MCP）

> **原文标题**：Introducing the Model Context Protocol
> **原文地址**：https://www.anthropic.com/news/model-context-protocol
> **作者**：Anthropic
> **发布时间**：2024-11-25
> **译文日期**：2026-12-01
> **版权**：原文及配图版权归 Anthropic 所有，本译文仅用于学习与研究

---

今天，我们开源了[模型上下文协议](https://modelcontextprotocol.io)（Model Context Protocol，MCP）——一套新的标准，用于把 AI 助手连接到数据所在的系统，包括内容仓库、业务工具和开发环境。它的目标是帮助前沿模型给出更好、更相关的回答。

随着 AI 助手被主流采用，业界在模型能力上投入巨大，推理与质量都快速进步。但即便是最先进的模型，也受制于与数据的隔离——被困在信息孤岛和遗留系统之后。每接入一个新的数据源，都需要单独定制实现，这让真正互联的系统难以扩展。

MCP 正是为解决这一挑战而生。它提供了一个通用、开放的标准，把 AI 系统与数据源连接起来，用单一协议取代碎片化的集成。结果是：让 AI 系统获取所需数据，变得更简单、更可靠。

## 模型上下文协议

模型上下文协议是一套开放标准，让开发者可以在自己的数据源与 AI 工具之间建立安全、双向的连接。架构很直接：开发者既可以通过 MCP 服务器暴露数据，也可以构建连接到这些服务器的 AI 应用（MCP 客户端）。

今天，我们为开发者推出模型上下文协议的三个主要组成部分：

- 模型上下文协议的[规范与 SDK](https://github.com/modelcontextprotocol)
- [Claude 桌面应用](https://claude.ai/download)中的本地 MCP 服务器支持
- 一个 MCP 服务器的[开源仓库](https://github.com/modelcontextprotocol/servers)

Claude 3.5 Sonnet 擅长快速构建 MCP 服务器实现，让组织和个人都能轻松地把最重要的数据集与各类 AI 工具连接起来。为帮助开发者上手探索，我们提供了针对 Google Drive、Slack、GitHub、Git、Postgres 和 Puppeteer 等流行企业系统的预置 MCP 服务器。

Block 和 Apollo 等早期采用者已把 MCP 集成进各自的系统；Zed、Replit、Codeium 和 Sourcegraph 等开发工具公司也在与 MCP 合作增强其平台——让 AI 智能体更好地检索相关信息，进一步理解编码任务周围的上下文，用更少的尝试次数产出更细致、更可用的代码。

「在 Block，开源不只是一种开发模式——它是我们工作的基石，也是我们的承诺：创造能带来有意义改变、并成为公共产品的技术，」Block 首席技术官 Dhanji R. Prasanna 表示。「像模型上下文协议这样的开放技术，是连接 AI 与现实应用的桥梁，让创新可及、透明，并扎根于协作。我们很高兴能参与这项协议的合作，并用它构建代理式系统，把人从机械性工作中解放出来，专注于创造。」

开发者现在可以针对一套标准协议来构建，而不必为每个数据源维护单独的连接器。随着生态成熟，AI 系统在不同工具和数据集之间迁移时能保持上下文，用更可持续的架构取代今天碎片化的集成。

## 开始使用

开发者今天就可以开始构建和测试 MCP 连接器。所有 [Claude.ai](http://claude.ai/) 套餐都支持把 MCP 服务器连接到 Claude 桌面应用。

Claude for Work 客户可以在本地开始测试 MCP 服务器，把 Claude 连接到内部系统和数据集。我们很快会提供开发者工具包，用于部署可服务整个 Claude for Work 组织的远程生产 MCP 服务器。

开始构建：

- 通过 [Claude 桌面应用](https://claude.ai/download)安装预置 MCP 服务器
- 跟随我们的[快速开始指南](https://modelcontextprotocol.io/quickstart)构建你的第一个 MCP 服务器
- 为我们的连接器与实现[开源仓库](https://github.com/modelcontextprotocol)做贡献

## 一个开放的社区

MCP 由 David Soria Parra 和 Justin Spahr-Summers 在 Anthropic 创建。我们致力于把 MCP 建设成一个协作式的开源项目与生态，也很期待听到你的反馈。无论你是 AI 工具开发者、希望利用现有数据的企业，还是探索前沿的早期采用者，我们都邀请你一起构建具备上下文感知能力的 AI 的未来。

---

*译注：原文正文较短，以上为全文；文中的产品立场与时间表述均为 2024 年 11 月原文，未作更新。*
