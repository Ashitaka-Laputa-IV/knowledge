# Anthropic / OpenAI / LangChain 官方博客时间脉络（2022-11 → 2026-12）

> 调研日期：2026-12-01
> 样本：Anthropic 46 篇、OpenAI 55 篇、LangChain 50 篇，全部为三家官方博客/新闻页的原文
> 数据来源：逐篇抓取官网页面，日期取页面标注（Anthropic `publishedOn`、OpenAI `publicationDateText`、LangChain 列表页日期 + 正文首日期），未使用搜索结果或 HN 提交日
> 原始素材：`research/data/blog-{anthropic,openai,langchain}.md`（本地临时文件，不随仓库提交）

## TL;DR

- **2022-11 到 2026-11 的四年，可以按「问题被谁接管」分成四段**：对话界面（2022）→ 工具与可靠性（2023–2024）→ agent 原语与 coding agent（2025）→ harness 与运行时商品化（2026）。
- **三家不是在同一条赛道上追赶，而是各自从不同起点往上挪一层**：OpenAI 把每一层都做成平台（ChatGPT → API → Assistants → Responses → Agents API）；Anthropic 把安全约束变成发布节奏、把协议变成公共基础设施（RSP/ASL、MCP、Agent Skills）；LangChain 每次抽象被模型吃掉就往上挪（chain → graph → runtime → harness → 平台）。
- **真正跨公司扩散的东西只有三样**：tool use（2023-06 起）、MCP（2024-11 起）、harness 概念（2025-07 起）。其余大多是各家的产品动作。
- **2025-09 到 2025-12 是密度最高的一段**：六周内三家先后从「库」转向「平台 + 工程化」，并在 2025-12-09 同一天把 MCP 和 AGENTS.md 交给同一个基金会。
- **2026 年的分水岭不是模型强度，而是「谁托管 agent 的状态、谁定义权限」**：OpenAI Agents API 复用 Codex harness，LangChain 把 Deep Agents 托管成项目文件夹，Anthropic 把 Claude Code 的 harness 卖成 SDK。
- **读官方博客要区分三种文本**：发布时说的、后来回填改写的、以及交给基金会后的标准文档。三家都有回填，OpenAI 尤其多。

---

## 0. 四个阶段（先看这张表）

| 阶段 | 时间 | 行业关键词 | OpenAI | Anthropic | LangChain |
| --- | --- | --- | --- | --- | --- |
| **一、把模型做成产品** | 2022-11 → 2023-05 | 对话界面、迭代部署、长上下文 | ChatGPT、GPT-4、plugins | Claude、100K context、宪法 | 种子轮，框架起步 |
| **二、把能力做成契约** | 2023-06 → 2024-12 | function calling、结构化输出、推理、协议 | function calling、DevDay、Structured Outputs、o1 | 三档命名、computer use、MCP、Building effective agents | LangSmith、LCEL、LangGraph、Platform beta |
| **三、把 agent 做成原语** | 2025-01 → 2025-12 | agent loop、coding agent、context engineering | Responses API + Agents SDK、Codex、GPT-5、AgentKit | Claude Code、Agent SDK、Agent Skills、MCP 捐赠 | 1.0、middleware、Deep Agents、三层定义 |
| **四、把运行时做成商品** | 2026-01 → 2026-12 | harness、沙箱、权限、标准治理 | Agents API、GPT-6、dots、Codex app | Fable/Mythos 分层、Agent Skills 捐赠、IPO | harness engineering、Managed Deep Agents、C 轮 |

一句话概括这四年：**模型能力一直在涨，但每涨一档，就有一层工程抽象被证明是必要的，然后被产品化。**

---

## 1. 统一时间轴（83 个节点）

筛选标准：改变了产品形态、定义了新抽象、或成为行业标准的节点。客户案例、播客、newsletter、人事公告不收录。

### 1.1 2022-11 → 2023-12：对话界面与工具调用

| 日期 | 公司 | 事件 | 为什么重要 |
| --- | --- | --- | --- |
| 2022-11-30 | OpenAI | [Introducing ChatGPT](https://openai.com/index/chatgpt) | 对话界面本身就是分发渠道；行业 UI 范式从此固定 |
| 2023-03-14 | OpenAI | [GPT-4](https://openai.com/index/gpt-4) | 预训练规模化 + 6 个月对齐，旗舰发布的叙事模板 |
| 2023-03-14 | Anthropic | [Introducing Claude](https://www.anthropic.com/news/introducing-claude) | 同日登场，用「helpful, honest, harmless」定位，聊天 + API 双入口 |
| 2023-03-23 | OpenAI | [ChatGPT plugins](https://openai.com/index/chatgpt-plugins) | 工具接入第一次产品化，但没有变成协议 |
| 2023-05-11 | Anthropic | [100K context windows](https://www.anthropic.com/news/100k-context-windows) | 上下文从 9K 到 100K，长上下文变成可售参数 |
| 2023-06-13 | OpenAI | [Function calling](https://openai.com/index/function-calling-and-other-api-updates) | 模型输出可执行意图，tool use 从提示词技巧变成 API 契约 |
| 2023-07-11 | Anthropic | [Claude 2](https://www.anthropic.com/news/claude-2) | 公测 + 100K + 公开基准，开始正面比能力 |
| 2023-07-18 | LangChain | [Announcing LangSmith](https://blog.langchain.com/announcing-langsmith) | 把「原型能跑、生产不行」这条裂缝做成产品 |
| 2023-08-01 | LangChain | [LangChain Expression Language](https://blog.langchain.com/langchain-expression-language) | 声明式组合，`Runnable` 接口与后续节点函数的前身 |
| 2023-09-19 | Anthropic | [Responsible Scaling Policy](https://www.anthropic.com/news/anthropics-responsible-scaling-policy) | 安全承诺变成可触发的 ASL 等级，不再是原则声明 |
| 2023-11-06 | OpenAI | [DevDay / Assistants API](https://openai.com/index/new-models-and-developer-products-announced-at-devday) | 128K 上下文 + 托管 agent 抽象，agent 第一次成为平台商品 |
| 2023-11-21 | Anthropic | [Claude 2.1](https://www.anthropic.com/news/claude-2-1) | 200K + tool use beta，工具调用进入 API 主路径 |
| 2023-12-12 | LangChain | [拆包：core / community](https://blog.langchain.com/the-new-langchain-architecture-langchain-core-v0-1-langchain-community-and-a-path-to-langchain-v0-1) | 先把包拆开，才能给 v0.1 一个兼容性承诺 |

### 1.2 2024：可靠性、推理、连接、可观测

| 日期 | 公司 | 事件 | 为什么重要 |
| --- | --- | --- | --- |
| 2024-01-08 | LangChain | [LangChain v0.1.0](https://blog.langchain.com/langchain-v0-1-0) | 首个稳定版，从「每周破坏性变更的实验框架」变成可依赖的库 |
| 2024-01-17 | LangChain | [LangGraph](https://blog.langchain.com/langgraph) | 官方承认 LCEL 表达不了循环，编排独立成层 |
| 2024-02-15 | LangChain | [LangSmith GA + A 轮](https://blog.langchain.com/langsmith-ga) | 8 万注册、4000 万条 trace，可观测性有了独立收入叙事 |
| 2024-03-04 | Anthropic | [Claude 3 三档](https://www.anthropic.com/news/claude-3-family) | Haiku/Sonnet/Opus 命名定型，此后每代三档成为固定节奏 |
| 2024-05-13 | OpenAI | [GPT-4o](https://openai.com/index/hello-gpt-4o) | 端到端多模态，音频响应 232ms，语音交互不再拼三段管线 |
| 2024-06-21 | Anthropic | [Claude 3.5 Sonnet + Artifacts](https://www.anthropic.com/news/claude-3-5-sonnet) | 中端价格超过自家旗舰，coding 与开发者生态真正起量 |
| 2024-06-27 | LangChain | [LangGraph v0.1 + Cloud](https://blog.langchain.com/langgraph-cloud) | 从「库」跨到「运行时 + 托管」，这是平台化的第一步 |
| 2024-08-06 | OpenAI | [Structured Outputs](https://openai.com/index/introducing-structured-outputs-in-the-api) | 复杂 schema 遵循 100% vs 不到 40%，模型可以嵌进软件流水线了 |
| 2024-08-13 | OpenAI | [SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified) | 给编码 agent 一把公共标尺，两年后又被官方宣布弃用 |
| 2024-09-12 | OpenAI | [o1-preview](https://openai.com/index/introducing-openai-o1-preview) | test-time compute 成为第二条 scaling 轴，「思考中」进入 UI |
| 2024-10-22 | Anthropic | [computer use](https://www.anthropic.com/news/3-5-models-and-computer-use) | agent 从「聊天」走向「操作软件」，尽管当时又慢又易错 |
| 2024-10-31 | LangChain | [LangGraph Platform beta](https://blog.langchain.com/langgraph-platform-announce) | 部署对象从「一个应用」变成「一类长时运行、有状态的 agent」 |
| 2024-11-25 | Anthropic | [Model Context Protocol](https://www.anthropic.com/news/model-context-protocol) | 连接层标准化，一年后成为跨厂商事实标准 |
| 2024-12-09 | OpenAI | [Sora 上线](https://openai.com/index/sora-is-here) | 视频生成消费化；该产品 2026-04-26 已下线 |
| 2024-12-14 | LangChain | [interrupt()](https://blog.langchain.com/making-it-easier-to-build-human-in-the-loop-agents-with-interrupt) | 人工审批从「自己拆图」变成运行时原语 |
| 2024-12-19 | Anthropic | [Building effective agents](https://www.anthropic.com/research/building-effective-agents) | 反复杂框架：多数成功案例用的是简单可组合模式 |
| 2024-12-20 | OpenAI | [Deliberative alignment](https://openai.com/index/deliberative-alignment) | 把安全规范文本教给推理模型，安全从打分变成可解释推理 |

### 1.3 2025：agent 原语、coding agent、上下文工程

| 日期 | 公司 | 事件 | 为什么重要 |
| --- | --- | --- | --- |
| 2025-01-14 | LangChain | [Ambient agents](https://blog.langchain.com/introducing-ambient-agents) | 从「人先发消息」转向「环境触发、必要时才找人」 |
| 2025-01-21 | OpenAI | [Stargate](https://openai.com/index/announcing-the-stargate-project) | 5000 亿美元自建算力，基础设施从租云变成国家项目 |
| 2025-01-23 | OpenAI | [Operator](https://openai.com/index/introducing-operator) | computer use 从基准测试变成消费功能，后被并入 ChatGPT agent |
| 2025-02-02 | OpenAI | [deep research](https://openai.com/index/introducing-deep-research) | 确立「长时程、多步、可交付」的 agent 产品范式 |
| 2025-02-24 | Anthropic | [Claude 3.7 Sonnet + Claude Code](https://www.anthropic.com/news/claude-3-7-sonnet) | 混合推理与终端 coding agent 同日发布，coding 成为主线 |
| 2025-03-11 | OpenAI | [Responses API + Agents SDK](https://openai.com/index/new-tools-for-building-agents) | API 形状从「一次问答」变成「一个 loop」 |
| 2025-04-16 | OpenAI | [o3 / o4-mini](https://openai.com/index/introducing-o3-and-o4-mini) | 工具调用被内建进思考过程，而不是外挂编排 |
| 2025-05-14 | LangChain | [LangGraph Platform GA](https://blog.langchain.com/langgraph-platform-ga) | 近 400 家公司上生产，收入重心转向运行时 |
| 2025-05-16 | OpenAI | [Codex](https://openai.com/index/introducing-codex) | 编码 agent 成为独立产品线，并长出专属模型分支 |
| 2025-05-21 | OpenAI | [Responses API 支持 MCP](https://openai.com/index/new-tools-and-features-in-the-responses-api) | 竞争对手采纳 MCP，协议地位基本确认 |
| 2025-05-22 | Anthropic | [Claude 4 + 激活 ASL-3](https://www.anthropic.com/news/claude-4) | 安全政策第一次真正卡住旗舰模型发布 |
| 2025-06-13 | Anthropic | [多 agent 研究系统](https://www.anthropic.com/research/multi-agent-research-system) | 子 agent 并行从论文走进生产系统，并公开失败经验 |
| 2025-06-23 | LangChain | [The rise of context engineering](https://blog.langchain.com/the-rise-of-context-engineering) | 给出被广泛引用的定义，问题域从「措辞」转向「喂什么」 |
| 2025-07-17 | OpenAI | [ChatGPT agent](https://openai.com/index/introducing-chatgpt-agent) | Operator 与 deep research 合并成一个通用入口 |
| 2025-07-30 | LangChain | [Deep Agents](https://blog.langchain.com/deep-agents) | planning + subagents + 文件系统 + 长提示，打包成 harness |
| 2025-08-05 | OpenAI | [gpt-oss](https://openai.com/index/introducing-gpt-oss) | Apache 2.0 开放权重，「前沿闭源 + 边缘开源」双轨成立 |
| 2025-08-07 | OpenAI | [GPT-5](https://openai.com/index/introducing-gpt-5) | router 替用户选模型，把「选型」从交互里删掉 |
| 2025-09-08 | LangChain | [Agent Middleware](https://blog.langchain.com/agent-middleware) | 公开承认旧 agent 抽象会在非平凡场景被抛弃 |
| 2025-09-15 | OpenAI | [GPT-5-Codex](https://openai.com/index/introducing-upgrades-to-codex) | 出现编码专用模型分支，Codex 不再是「一个产品」而是「一条线」 |
| 2025-09-29 | Anthropic | [Sonnet 4.5 + Agent SDK](https://www.anthropic.com/news/claude-sonnet-4-5) | 支撑 Claude Code 的整套 harness 被做成商品 |
| 2025-09-29 | Anthropic | [Effective context engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) | 同一术语在两家公司分别落地，说明它已经是共识而非口号 |
| 2025-10-06 | OpenAI | [Apps SDK + AgentKit](https://openai.com/index/introducing-agentkit) | 第二次平台化尝试，这次补上了工程化与 eval 环节 |
| 2025-10-16 | Anthropic | [Agent Skills](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills) | 用文件夹打包程序性知识，agent 可按需加载 |
| 2025-10-22 | LangChain | [LangChain / LangGraph 1.0](https://blog.langchain.com/langchain-langgraph-1dot0) | 兼容承诺 + 抽象变薄，旧写法被正式放弃 |
| 2025-10-25 | LangChain | [framework / runtime / harness](https://blog.langchain.com/agent-frameworks-runtimes-and-harnesses-oh-my) | 三层术语定型，此后所有厂商叙事都绕不开这套分类 |
| 2025-11-04 | Anthropic | [Code execution with MCP](https://www.anthropic.com/research/code-execution-with-mcp) | 让 agent 写代码调工具，token 从 15 万降到 2000 |
| 2025-11-24 | Anthropic | [advanced tool use + Opus 4.5](https://www.anthropic.com/research/advanced-tool-use) | 工具数量本身成为新瓶颈，需要「工具搜索」 |
| 2025-11-26 | Anthropic | [长时 agent 的 harness](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) | 跨上下文窗口的「换班」问题被正式命名 |
| 2025-12-09 | Anthropic / OpenAI | [MCP 捐赠 + AAIF 成立](https://www.anthropic.com/news/donating-the-model-context-protocol-and-establishing-of-the-agentic-ai-foundation) | 同一天：MCP 与 AGENTS.md 交给同一个基金会 |
| 2025-12-11 | OpenAI | [GPT-5.2](https://openai.com/index/introducing-gpt-5-2) | 长时程 agent 的瓶颈被明确为上下文管理，而不是模型智力 |

### 1.4 2026：harness、运行时商品化、资本市场

| 日期 | 公司 | 事件 | 为什么重要 |
| --- | --- | --- | --- |
| 2026-01-22 | Anthropic | [Claude 新宪法](https://www.anthropic.com/news/claude-new-constitution) | 价值观文档不再只是对外解释，而是直接参与训练 |
| 2026-02-02 | OpenAI | [Codex app](https://openai.com/index/introducing-the-codex-app) | coding agent 有了独立 GUI 工作台，开始承载非编码工作 |
| 2026-02-05 | OpenAI | [GPT-5.3-Codex](https://openai.com/index/introducing-gpt-5-3-codex) | 模型按「使用场景」而不是「能力等级」命名 |
| 2026-02-12 | Anthropic | [G 轮 300 亿美元](https://www.anthropic.com/news/anthropic-raises-30-billion-series-g-funding-380-billion-post-money-valuation) | 3800 亿美元估值，run-rate 140 亿美元，商业化有了硬数字 |
| 2026-02-17 | LangChain | [harness engineering](https://blog.langchain.com/improving-deep-agents-with-harness-engineering) | 只改 harness、模型不动，Terminal Bench 2.0 从 52.8 到 66.5 |
| 2026-02-24 | Anthropic | [RSP 3.0](https://www.anthropic.com/news/responsible-scaling-policy-v3) | 从「等级制」补向「透明度与问责」，承认 ASL-4 长期留白 |
| 2026-03-05 | OpenAI | [GPT-5.4](https://openai.com/index/introducing-gpt-5-4) | 1M 上下文 + tool search，规模化的瓶颈变成「找对工具」 |
| 2026-03-10 | LangChain | [Agent = Model + Harness](https://blog.langchain.com/the-anatomy-of-an-agent-harness) | harness 从营销词变成有组成清单的工程对象 |
| 2026-03-11 | OpenAI | [Responses API 加 computer environment](https://openai.com/index/equip-responses-api-computer-environment) | 把「agent 需要一台电脑」写成架构文档 |
| 2026-03-24 | Anthropic | [长时应用开发的 harness 设计](https://www.anthropic.com/research/harness-design-long-running-apps) | GAN 式 generator + evaluator，主观判断被拆成评分标准 |
| 2026-04-15 | OpenAI | [Agents SDK 原生沙箱](https://openai.com/index/the-next-evolution-of-the-agents-sdk) | SDK 从「编排库」变成「运行时」 |
| 2026-04-16 | Anthropic | [Opus 4.7](https://www.anthropic.com/news/claude-opus-4-7) | 官方口径变成「硬 coding 工作可以直接交出去」 |
| 2026-05-13 | LangChain | [Engine / Managed Deep Agents / SmithDB](https://blog.langchain.com/introducing-langsmith-engine) | 平台围绕「单一 agent 记录」重组，观测被逼成基础设施 |
| 2026-06-09 | Anthropic | [Fable 5 / Mythos 5](https://www.anthropic.com/news/claude-fable-5-mythos-5) | 同一个底座拆成两个访问层级，竞争变成「谁能用最强」 |
| 2026-07-24 | Anthropic | [Opus 5](https://www.anthropic.com/news/claude-opus-5) | 前沿能力下放到主力档，价格减半 |
| 2026-09-03 | OpenAI | [GPT-6 Astra](https://openai.com/index/gpt-6-astra) | FrontierMath Tier 4 拿到 98%，GPT-6 家族起点 |
| 2026-09-10 | OpenAI | [Agents API](https://openai.com/index/introducing-the-agents-api) | agent 运行时本身成为产品，直接复用 Codex harness |
| 2026-09-29 | OpenAI | [dots](https://openai.com/index/introducing-dots) | 主动式助手：它先动手，用户审批 |
| 2026-10-22 | Anthropic | [捐赠 Agent Skills](https://www.anthropic.com/news/donating-agent-skills-to-the-agentic-ai-foundation) | 70+ 平台接入，含 ChatGPT、Cursor、Copilot，标准路径复刻 MCP |
| 2026-11-13 | LangChain | [C 轮 3 亿美元](https://blog.langchain.com/series-c) | 30 亿美元估值，7000+ 组织使用 LangSmith |
| 2026-11-17 | OpenAI | [GPT-6.2 Astra + Sol](https://openai.com/index/introducing-gpt-6-2-astra-sol) | 高低搭配，模型发布与分发渠道、推理速度打包 |
| 2026-11-18 | Anthropic | [IPO 定价](https://www.anthropic.com/news/anthropic-prices-initial-public-offering) | 每股 83 美元，Nasdaq 代码「ANT」，11-19 开始交易 |
| 2026-11-25 | Anthropic | [Messages API 迁移到 Rust](https://www.anthropic.com/research/migrating-api-to-rust) | agent 开始接手生产系统的大型重构，且用 agent 做交叉验证 |

---

## 2. 三条路线，三种「往上挪一层」

### 2.1 OpenAI：把每一层都做成平台

| 阶段 | 时间 | 标志 | 这一层在卖什么 |
| --- | --- | --- | --- |
| 界面 | 2022-11 → 2023-05 | ChatGPT、GPT-4 | 卖「一个可以对话的模型」 |
| API 契约 | 2023-06 → 2023-11 | function calling、DevDay | 卖「可编程的能力 + 托管状态」 |
| 可靠性 | 2024 | Structured Outputs、o1、Realtime | 卖「能进生产流水线的模型」 |
| agent 原语 | 2025 | Responses API、Agents SDK、Codex、AgentKit | 卖「一个 loop + 一套工具」 |
| 运行时 | 2026 | Agents SDK 沙箱、Agents API、dots | 卖「替你跑 agent 的那台机器」 |

这条线最清楚的地方是**它每次都在放弃上一层**：agent 场景的主原语从 Chat Completions 换成 Responses，Assistants API 被弃用，Operator 被并入 ChatGPT agent。从博客叙事看，OpenAI 很少长期维护「上一代方案」的体面。

### 2.2 Anthropic：把安全约束变成产品节奏，把协议变成基础设施

| 阶段 | 时间 | 标志 | 它在积累什么 |
| --- | --- | --- | --- |
| 能力证明 | 2023 | Claude、100K、Claude 2 | 长上下文 + 可解释性研究 |
| 治理框架 | 2023-09 → 2024-10 | RSP、RSP 改版 | 一套能约束自己发布的等级制度 |
| 开发者生态 | 2024-06 → 2024-12 | 3.5 Sonnet、computer use、MCP | coding 口碑 + 连接层标准 |
| coding 主线 | 2025 | Claude Code、Agent SDK、Agent Skills | 把 harness 变成可交付物 |
| 分层与资本 | 2026 | Fable/Mythos、IPO | 能力按访问层级出售 |

Anthropic 的特殊之处：**安全和产品不是两条线**。ASL-3 在 2025-05 真正卡住了 Opus 4 的发布；2026 年的 Fable 5 / Mythos 5 直接把「最强能力」和「一般可用」拆成两个 SKU。这在时间线上是连续动作，不是公关话术。

### 2.3 LangChain：抽象被吃掉，就往上挪一层

| 阶段 | 时间 | 标志 | 被什么逼的 |
| --- | --- | --- | --- |
| 框架 | 2023 | LangSmith、LCEL、LangServe | 原型到生产缺可观测性 |
| 编排 | 2024 | LangGraph、Cloud、Platform | LCEL 表达不了循环与状态 |
| 稳定化 | 2025 上半年 | v0.1/v0.2、Platform GA | 生产团队要求兼容承诺 |
| 变薄 | 2025 下半年 | middleware、1.0、context engineering | 模型变强，厚抽象开始碍事 |
| harness | 2026 | Deep Agents、Managed Deep Agents、Engine | 竞争单位从「怎么编排」变成「整套执行环境」 |

LangChain 的博客里有一句自我批评值得记住：「任何非平凡场景下，开发者都会毕业离开这层抽象。」它每次都是**先承认抽象不够，再往上一层**——这既是它的生存方式，也解释了为什么它的术语更新得比谁都勤。

---

## 3. 交叉影响：概念是怎么扩散的

| 概念 | 首次出现 | 扩散路径 | 终局 |
| --- | --- | --- | --- |
| **工具调用** | OpenAI 2023-03 plugins / 2023-06 function calling | Anthropic 2023-11 tool use beta → MCP 2024-11 | 变成 API 契约，再由 MCP 统一连接层 |
| **computer use** | Anthropic 2024-10 公测 | OpenAI 2025-01 Operator → 2025-07 ChatGPT agent | 从「能点鼠标」变成「有自己电脑的通用 agent」 |
| **协议** | Anthropic 2024-11 MCP | OpenAI 2025-05 采纳 → 2025-12 共建 AAIF | 公司项目 → 基金会标准 |
| **context engineering** | LangChain 2025-06 定义 | Anthropic 2025-09 展开 → LangChain 2025-09 middleware | 从文章术语变成框架原语 |
| **coding agent** | Anthropic 2025-02 Claude Code | OpenAI 2025-05 Codex → 2026-02 Codex-native 模型 | 从功能变成独立产品线、模型分支与计费方式 |
| **harness** | LangChain 2025-07 Deep Agents | LangChain 2025-10 三层定义 → Anthropic 2025-11 长时 harness → 2026-03 公式化 | 从产品名变成工程学科，再变成三家共同的架构语言 |
| **技能包** | Anthropic 2025-10 Agent Skills | 2025-12 转为开放标准 → 2026-10 捐赠 AAIF | 70+ 平台接入（含 ChatGPT、Cursor、Copilot），路径与 MCP 相同 |
| **eval / 可观测** | LangChain 2023-07 LangSmith | OpenAI 2025-10 AgentKit evals → LangChain 2026-05 Engine | 从「看 trace」变成「自动聚类失败并起草修复」 |

两个值得单独说的传播链：

**MCP 的一年。** 2024-11-25 发布 → 2025-05-21 竞争对手在自己的核心 API 里支持（半年）→ 2025-12-09 与 AGENTS.md 一起进 AAIF（一年多一点）→ 2026 年成为公共基础设施。这条路径说明：**在 agent 时代，一个协议被对手采纳的速度，比一个模型被对手追平的速度更能决定格局。**

**Skills 的一年。** 2025-10-16 发布 → 2025-12 转为开放标准 → 2026-10-22 捐赠，官方称 70+ 平台接入（含 ChatGPT、Cursor、GitHub Copilot、VS Code）。Anthropic 几乎是把 MCP 的剧本原样重演了一遍，连「一年后交给基金会」的节奏都对得上。

---

## 4. 共振时刻：同一周里三家在回答同一个问题

把三条时间轴叠起来看，会发现密度不均：有些月份什么都没发生，有些两周内三家同时转向。

| 时间窗 | 发生了什么 | 共同在回答的问题 |
| --- | --- | --- |
| 2023-03-14 | OpenAI 发 GPT-4，Anthropic 发 Claude | 旗舰模型要不要公开基准、怎么讲安全 |
| 2024-10 → 2024-11 | Anthropic 发 computer use（10-22），一个月后发 MCP（11-25） | agent 能操作什么 + agent 怎么连东西 |
| 2025-05-21 → 05-22 | OpenAI 宣布支持 MCP，第二天 Anthropic 发 Claude 4 | 协议与产品谁先谁后 |
| 2025-09 → 2025-10 | LangChain middleware / 1.0（09-08、10-22）、Anthropic Agent SDK / Skills（09-29、10-16）、OpenAI AgentKit / Apps SDK（10-06） | 「库」怎么变成「平台 + 工程化」 |
| 2025-12-09 | MCP 与 AGENTS.md 同日进 AAIF | 标准该由公司还是基金会持有 |
| 2026-02-17 → 03-24 | LangChain harness 实验（02-17）、OpenAI computer environment（03-11）、Anthropic harness 设计（03-24） | harness 到底包含哪几件东西 |
| 2026-09-03 → 09-10 | GPT-6 Astra 发布，一周后 Agents API 复用 Codex harness | 模型和运行时要分开卖还是一起卖 |
| 2026-11-13 → 11-18 | LangChain C 轮、GPT-6.2、Anthropic IPO 定价 | agent 公司的估值锚点是什么 |

**判断**（不是事实）：这种共振不是巧合，而是因为三家面对的是一份相同的问题清单——上下文怎么组织、状态存在哪、失败后从哪恢复、谁能批准、怎么评估。谁先给出可复用的答案，谁就定义下一轮术语。

---

## 5. 变与不变

### 5.1 一直在变的

1. **术语每 12–18 个月换一次。** prompt engineering（2022–2023）→ chain / agent（2023–2024）→ context engineering（2025）→ harness engineering（2026）。
2. **抽象越来越薄，控制点越来越多。** LangChain 从 LCEL 的管道，退到 middleware 的钩子，再退到 harness 的组件清单；模型越强，框架越不敢替你做决定。
3. **交付形态一路外扩。** API → SDK → runtime → 托管服务。2026 年三家都在卖「替你跑」而不是「给你调」。
4. **模型命名从能力等级转向场景与访问层级。** Opus/Sonnet/Haiku（2024）→ GPT-5.3-Codex（2026-02）→ Fable/Mythos（2026-06）。

### 5.2 一直没变的

1. **状态托管始终是商业化的支点。** Assistants API → Responses API → Agents API；LangGraph Platform → Managed Deep Agents；Claude Code → Agent SDK。换的是名字，卖的是同一件事。
2. **eval 与可观测性始终是「demo 到生产」的收费站。** LangSmith 2023 年就押这一注，2026 年三家都在这上面加产品。
3. **安全叙事始终跟着发布节奏走。** RSP 卡发布、Model Spec、deliberative alignment、Fable/Mythos 分层、GPT-6 Cyber 分级准入——每一次都是「先上防护，再证明」。
4. **连接层始终会被标准化。** plugins 失败、function calling 成功、MCP 成为标准、Skills/AGENTS.md 跟进。失败的是产品，成功的是协议。

---

## 6. 对从业者的五条（个人判断）

1. **追问题，不要追术语。** 四年换了四套词，底层问题没变：每一步给模型什么上下文、失败后从哪恢复、谁能批准、怎么判断好坏。术语只是不同公司在不同阶段的叫法。
2. **投资协议层，不要投资编排 API。** chain、AgentExecutor、Assistants API、create_react_agent 都被替换过；MCP、Skills、AGENTS.md 还在往上走。工具写成 MCP server，是目前唯一跨厂商保值的做法。
3. **coding agent 是观察三家的最佳窗口。** Claude Code（2025-02）→ Codex（2025-05）→ Codex-native 模型（2026-02）→ Agents API 复用 Codex harness（2026-09）。这条线同时暴露了模型能力、harness 设计、权限模型和商业模式。
4. **2026 年的分水岭是「谁托管状态 + 谁定义权限」，不是「谁模型强」。** 三家最强模型在基准上的差距，远小于它们在权限、沙箱、审批上的产品差距。
5. **读官方博客要分三层。** 发布时的说法、后来回填的修订、交给基金会后的标准文本。同一篇文章可能三者都有，引用时必须说明是哪一层。

---

## 7. 口径、偏差与已知问题

- **样本是筛选后的节点，不是全量。** 三站实际规模：Anthropic sitemap 约 500 篇（news 282 + research 218），OpenAI RSS 1,433 条（回溯到 2015-12），LangChain 列表页 568 篇（2023-01 起）。本文从中筛出 151 篇作为素材，再压缩成 83 个时间轴节点。
- **日期口径。** Anthropic 取页面内嵌 `"publishedOn"`；OpenAI 取 `publicationDateText` 并与 RSS `pubDate` 交叉核对（60/60 一致）；LangChain 取列表页发布日期，并与正文首个 `Month D, YYYY` 串核对（50/50 一致）。
- **LangChain 的 RSS 不能用来定日期。** 其 `pubDate` 是 Webflow 的最后修改时间，2025-10 的文章在 RSS 里显示为 2026-08-26。
- **页面会被回填。** OpenAI 的 Sora 页已标注产品 2026-04-26 下线，Operator 页标注 2025-07-17 并入 ChatGPT agent，多篇旧模型页顶部加了「最新是 GPT-6.2」的横幅；Anthropic 的 Fable 5 页有「6-12 暂停、7-01 恢复」的更新注记。本文引用的是**发布时的事实**，与页面当前文案可能不同。
- **因果只写在有同期证据的地方。** 第二节的「被什么逼的」、第四节的共振解读属于判断，文中已标注；其余是时间顺序陈述，不构成因果证明。
- **未收录**：客户案例、播客、newsletter、政策评论、人事与团队介绍。它们对「产品与技术路线」的解释力弱，但对商业叙事有价值，适合另起一篇。

---

## 附录：三家的索引页结构（实测，2026-12-01）

| 站点 | 入口 | 分页 | RSS | 拿全量的办法 | 日期字段 |
| --- | --- | --- | --- | --- | --- |
| Anthropic | `/news`、`/research`、`/engineering`（策展视图） | 无分页，固定 24 条 | 无（10 个地址全 404） | `sitemap.xml`，601 个 loc | HTML 内 `"publishedOn"` |
| OpenAI | `/news`（`/index` 已 canonical 到 `/news/`） | 无服务端分页，只有 Load more | 有，`/news/rss.xml`，1,433 条 | RSS 优先，sitemap 按栏目补 | `publicationDateText` |
| LangChain | 根路径即列表页 | `?8457a1db_page=1..36` | 有，`/rss.xml` 100 条，日期不可用 | 逐页翻 36 页，去重得 568 篇 | 列表页日期 + 正文日期 |

两个实用结论：

- **Anthropic 的工程博客没有独立命名空间。** `/engineering` 只是策展页，工程文章的真实地址都在 `/research/<slug>`，sitemap 里没有任何 `/engineering/<slug>`。
- **OpenAI 的 `/index` 已经不是索引页。** 它 canonical 到 `/news/`，而 `/news/` 只渲染 8–9 张卡片就转客户端加载，翻不完历史。

---

## 参考链接

- Anthropic 新闻：<https://www.anthropic.com/news>
- Anthropic 研究：<https://www.anthropic.com/research>
- Anthropic 工程（策展）：<https://www.anthropic.com/engineering>
- OpenAI 新闻：<https://openai.com/news/>
- OpenAI RSS：<https://openai.com/news/rss.xml>
- LangChain 博客：<https://blog.langchain.com/>
- LangChain 博客 RSS：<https://blog.langchain.com/rss.xml>
- LangSmith changelog（2025-01 起）：<https://docs.langchain.com/langsmith/changelog.md>

以上页面访问日期均为 2026-12-01。文中所有单篇文章链接均为直接抓取过的地址，未经二次跳转改写。
