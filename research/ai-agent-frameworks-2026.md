# 2026 年 AI Agent 框架调研：从 LangChain 生态往外看

> 调研日期：2026-11-30
> 数据来源：各项目 GitHub API、PyPI / npm registry、官方文档与发布公告
> 版本号均为调研当天的 latest

## TL;DR

- **你未必需要「离开」LangChain，但需要更新对它的认知。** 2026 年的 LangChain 1.x 已经不是在 LCEL 上叠链的旧框架：`create_agent` 跑在 LangGraph 上，中间件、持久化、HITL 都是现成的。
- 2026 年的竞争焦点已经从「怎么调模型」变成四件事：**durable execution、agent harness、类型化契约、eval/observability**。
- Python 生产环境的主流短名单：**LangGraph 1.2 / PydanticAI 2.x / OpenAI Agents SDK / Google ADK 2.x / Microsoft Agent Framework 1.0 / Claude Agent SDK**。
- TypeScript 只有两个真正的默认答案：**Mastra**（做 agent 产品）和 **Vercel AI SDK**（给现有 Web 产品加 agent 能力）；**Eve** 是 2026 年新的文件系统式 durable agent 框架，值得观察。
- 如果只学一样东西：**MCP + OpenTelemetry + eval 数据集**。这三样跨框架可迁移；编排代码不可迁移。

---

## 0. 先给结论

按你的情况（已经在 LangChain 生态里），最理性的路线不是「换一套」，而是：

1. **先把 LangChain 1.x + LangGraph 1.x 用对**：淘汰 `AgentExecutor` / 旧 chain，改用 `create_agent` + middleware + checkpointer。
2. **用一个小项目试 PydanticAI 或 OpenAI Agents SDK**，建立「轻框架」的手感。
3. **需要长时任务/人工审批时，留在 LangGraph 或换 Microsoft Agent Framework**，不要自己造 durable runtime。
4. **做 coding / computer-use agent 时，直接看 Claude Agent SDK 或 Deep Agents**，不要从零写 harness。
5. **把工具层做成 MCP server**。这是唯一能让你未来换框架时不重写集成的投资。

一句话：**LangChain 不是「过时」，而是「太大」。2026 年的趋势是把它的每一层拆开，按需取用。**

---

## 1. 2026 年的五个结构性变化

### 1.1 从「框架」变成「运行时 + harness」

2024 年大家比的是 chain、tool、memory 的封装；2026 年比的是：

- 进程挂了能不能从 checkpoint 恢复
- 能不能暂停等人工审批，几天后继续
- 能不能在隔离沙箱里跑 shell / 文件操作
- 能不能把长上下文压缩、把子 agent 的结果收回来

这就是为什么 LangGraph、Microsoft Agent Framework、Temporal 类方案重新变重要，也是为什么 Anthropic 直接把 Claude Code 的 harness 做成 SDK 卖。

### 1.2 厂商 SDK 成为一等公民

OpenAI、Anthropic、Google、Microsoft 都出了自己的 agent SDK。它们的共同点：**和自己的模型/云绑定最深，但都声称支持多模型**。实际选型时，厂商 SDK 的「原生体验」和「锁定风险」要一起算。

### 1.3 MCP 成为事实标准

工具集成层正在从「每个框架一套 tool 封装」收敛到 MCP。2026 年主流框架都支持 MCP client；Microsoft Agent Framework 还支持 A2A。**把工具写成 MCP server，是跨框架保值的做法。**

### 1.4 OpenTelemetry 成为默认，而不是加分项

LangGraph 靠 LangSmith，OpenAI 靠自带 tracing，Microsoft/Google/PydanticAI 都默认 OTel。选框架时如果 trace 只能进某家的 SaaS，要把它当成成本。

### 1.5 「多 agent」退潮，「可控的 agent 系统」上位

CrewAI 式的角色扮演仍然适合原型，但生产环境越来越少让一群 agent 自由对话。主流做法是：**一个主 agent + 明确的子 agent/工具边界 + 确定性 workflow 包住不确定性**。

---

## 2. 全景图（2026-11-30）

| 框架 | 语言 | 当前版本 | GitHub stars | 定位 | 最适合 |
| --- | --- | --- | --- | --- | --- |
| **LangGraph** | Python / TS | 1.2.24 | 45.6k | 显式状态图 + durable runtime | 复杂、长时、需要 HITL 的生产 workflow |
| **LangChain** | Python / TS | 1.5.2 / 1.6.8 | 150k | `create_agent` + middleware，跑在 LangGraph 上 | 想快速起一个 agent，又不想被低层细节淹没 |
| **Deep Agents** | Python / TS | 0.7.43 | 31.7k | 带文件系统、子 agent、skills 的 harness | 长任务、研究型、coding agent |
| **PydanticAI** | Python | 2.77.0 | 21.5k | 类型安全、依赖注入、结构化输出 | FastAPI 风格的 Python 服务 |
| **OpenAI Agents SDK** | Python / TS | 0.26.0 / 0.22.0 | 30.9k | 最小原语：agent、handoff、guardrail、session | OpenAI 为主、想少学概念 |
| **Claude Agent SDK** | Python / TS | 0.2.189 / 0.3.332 | 8.7k | 把 Claude Code 的 agent loop 做成库 | coding、computer-use、文件/命令类任务 |
| **Google ADK** | Python / TS / Go / Java / Kotlin | 2.15.1 / 2.5.0 | 22.4k | 多语言 + 图 workflow + GCP 部署 | Gemini / Google Cloud 团队 |
| **Microsoft Agent Framework** | Python / .NET | 1.26.0（Python） | — | AutoGen + Semantic Kernel 的合并继任者 | Azure / .NET / 企业多 agent |
| **Mastra** | TypeScript | 1.40.2 | 29.9k | 全栈 TS agent 框架（workflow、RAG、eval、studio） | TS 团队做 agent 产品 |
| **Vercel AI SDK** | TypeScript | 7.0.185 | 28.3k | LLM 原语 + UI streaming + agent 类 | 给 Next.js/Node 产品加 AI 功能 |
| **Eve** | TypeScript | 1.0 RC | — | 文件系统式 durable agent（instructions/tools/skills 都是文件） | Vercel 上的长时后台 agent |
| **Strands Agents** | Python / TS | 1.68.0 | 9.3k | 模型驱动的轻量 harness，AWS 深度集成 | AWS / Bedrock 团队 |
| **CrewAI** | Python | 1.15.45 | 61.4k | 角色化 crew + 确定性 Flow | 多 agent 原型、任务编排 |
| **Agno** | Python | 3.2.1 | 43.3k | 自托管 agent 平台（runtime + memory + tracing） | 想自己托管一套 agent 平台 |
| **LlamaIndex** | Python / TS | 0.14.26 | 53.1k | 文档处理 + 检索 + Workflows | RAG 为主的应用 |
| **Haystack** | Python | 3.5.0 | 27.1k | 模块化 pipeline / 检索 / 多模态 | 生产 RAG、搜索、对话系统 |
| **DSPy** | Python | 3.5.0 | — | 用「编译」而不是「手写 prompt」优化 LM 程序 | prompt/评测驱动的优化 |

> 说明：stars 来自 GitHub API，只反映社区热度，不代表生产质量。Microsoft Agent Framework 的 GitHub 仓库在调研时通过网页/API 均返回 404（官方博客仍指向该地址），因此不列 stars；其 Python 包和官方文档正常。

---

## 3. 分层解读

### 3.1 显式编排：LangGraph / Microsoft Agent Framework / Google ADK

**共同点**：你定义状态、节点、边；框架负责 checkpoint、恢复、流式输出、人工中断。适合「流程本身要可审计」的场景。

- **LangGraph 1.2**：Python/TS 里最成熟的选择。`interrupt()` + checkpointer 是 HITL 的标准做法；缺点是图抽象有学习曲线，简单任务会显得重。
- **Microsoft Agent Framework 1.0**：2026-04-03 GA，AutoGen + Semantic Kernel 的正式继任者。优势是 .NET 一等公民、Azure/Foundry 集成、sequential/concurrent/handoff/group chat/Magentic-One 等编排模式、YAML 声明式 agent。适合微软技术栈。
- **Google ADK 2.x**：2026 年补上了 graph workflow，语言覆盖最广（Python/TS/Go/Java/Kotlin），部署路径通 Vertex/Gemini Enterprise。离开 GCP 后摩擦明显。

> 如果你已经在 LangGraph 上，**没有理由为了「新」而迁到 ADK/MAF**，除非团队栈是 GCP 或 Azure/.NET。

### 3.2 最小循环：OpenAI Agents SDK / Strands / smolagents

- **OpenAI Agents SDK**：2026 年仍然是 0.x，但功能已经很全：handoff、guardrail、session、MCP、sandbox agents、realtime/voice、tracing。设计哲学是「少抽象」。
- **Strands**：AWS 的模型驱动 loop，几行代码起一个 agent，OTel 内置，Bedrock 集成最顺。
- **smolagents**：Hugging Face 的「agent 写代码当动作」极简库，适合实验和教学，不适合复杂生产编排。

> 这一类的代价是：**控制流交给模型**。需要严格分支、审批、补偿逻辑时，还是要上 3.1。

### 3.3 类型安全：PydanticAI

PydanticAI 的核心卖点不是「又一个 agent 框架」，而是：

- 工具入参/出参、结构化输出都用 Pydantic 校验，模型返回垃圾会自动重试
- 依赖注入（`RunContext`）让 agent 像 FastAPI 的 handler 一样可测试
- 原生 token/request/tool-call 预算控制
- 2.x 增加 capabilities、YAML agent spec、durable execution

适合「agent 是服务里的一个函数」的场景。生态比 LangChain 小，但抽象更干净。

### 3.4 Agent harness：Claude Agent SDK / Deep Agents / OpenAI Sandbox / Eve

2026 年最明显的新品类。它们不只是「调模型的循环」，而是**自带文件系统、shell、子 agent、上下文压缩、权限模型**的完整 harness。

- **Claude Agent SDK**：把 Claude Code 的 agent loop 做成 Python/TS 库，带 built-in tools、hooks、subagents、MCP、sessions、permissions、skills/commands/memory。适合做 coding agent、运维 agent、需要读写文件的自动化。
- **Deep Agents**：LangChain 家的 batteries-included harness，内置文件系统、子 agent、skills、长期记忆。适合研究型/长任务 agent。
- **OpenAI Sandbox Agents**：在隔离 workspace 里跑 specialist，支持 manifest 定义文件、可恢复的 sandbox session。
- **Eve**：Vercel 的 filesystem-first 方案，`agent/` 目录下放 `instructions.md`、`tools/`、`skills/`、`channels/`、`schedules/`，session 和 step 可跨重启恢复。

> 这一类最适合「让 agent 干一整件事」，而不是「在请求里调一次模型」。代价是权限面和沙箱成本。

### 3.5 TypeScript：Mastra / Vercel AI SDK / Eve

- **Mastra**：全栈 TS 框架，agent、workflow、RAG、memory、eval、guardrail、tracing、Studio 一体。适合「agent 就是产品」。
- **Vercel AI SDK 7**：更适合「产品里加 AI 功能」：UI streaming、tool calling、agent 类、多 provider。和 Next.js 集成最顺。
- **Eve**：新，1.0 RC，文件系统式，durable session，Vercel 部署最顺。适合长时后台 agent，但生态和文档还在早期。

> TS 团队先问一句：**agent 是产品，还是产品的一个功能？** 前者 Mastra，后者 AI SDK。

### 3.6 专用层：CrewAI / LlamaIndex / Haystack / DSPy

- **CrewAI**：角色化多 agent 的原型速度仍然最快；生产建议用它的 Flow（确定性编排），不要把自由对话的 crew 直接上生产。
- **LlamaIndex / Haystack**：如果你的问题 80% 是「把文档找对」，它们比通用 agent 框架更合适。
- **DSPy**：不解决编排，解决「prompt 和 exemplar 怎么自动优化」。适合有评测集、愿意把 prompt 当程序编译的团队。

---

## 4. LangChain 生态现在到底是什么

很多人对 LangChain 的印象停留在 2023 年的 `LLMChain` / `AgentExecutor` / LCEL。2026 年的实际结构是：

```
langchain 1.x          # 高层入口：create_agent + middleware
   └── langgraph 1.x   # 低层运行时：状态图、checkpoint、interrupt、streaming
        └── langchain-core
deepagents             # 在 LangGraph 之上的 harness（文件系统、子 agent、skills）
langchain-classic      # 旧的 chain / AgentExecutor / indexing API
langsmith              # 观测、eval、部署（商业产品）
```

关键变化：

| 旧写法 | 2026 写法 |
| --- | --- |
| `AgentExecutor` | `create_agent` |
| `create_react_agent`（LangGraph prebuilt） | `create_agent`（已废弃旧入口） |
| LCEL chain 拼一切 | 普通 Python/TS + agent + tools |
| callbacks 做观测 | middleware + OpenTelemetry/LangSmith |
| 自己管 memory | checkpointer / session |
| 自己写 prompt 优化 | 可选 DSPy / LangSmith eval |

所以「止步于 LangChain」的真实风险不是版本老，而是**只学了高层 API，没有掌握 LangGraph 的运行时语义**（checkpoint、interrupt、state schema、durability）。这些才是 2026 年真正值钱的部分。

### 最小 agent 的写法对比

```python
# LangChain 1.x：概念最少，底层是 LangGraph
from langchain.agents import create_agent
agent = create_agent("openai:gpt-5", tools=[get_weather], system_prompt="...")
result = agent.invoke({"messages": [{"role": "user", "content": "SF 天气？"}]})
```

```python
# PydanticAI：类型和依赖注入优先
from pydantic_ai import Agent
agent = Agent("openai:gpt-5", instructions="...")
result = agent.run_sync("SF 天气？")
```

```python
# OpenAI Agents SDK：原语最少，handoff/guardrail/session 内置
from agents import Agent, Runner
agent = Agent(name="assistant", instructions="...", tools=[get_weather])
result = Runner.run_sync(agent, "SF 天气？")
```

三个都能干活。差别在：**出错时你能看到什么、恢复时你能从哪里继续、换模型时你要改多少。**

---

## 5. 选型决策树

```
你的主要语言？
├── TypeScript
│   ├── agent 是产品本身 → Mastra
│   ├── 给现有 Web 产品加 AI → Vercel AI SDK
│   └── 长时后台 agent / 文件式配置 → Eve（观察，1.0 RC）
├── .NET / Azure
│   └── Microsoft Agent Framework
└── Python
    ├── 需要显式分支、审批、崩溃恢复 → LangGraph
    ├── 单 agent、强类型、FastAPI 风格 → PydanticAI
    ├── OpenAI 为主、想少学概念 → OpenAI Agents SDK
    ├── coding / 文件 / shell / computer-use → Claude Agent SDK 或 Deep Agents
    ├── GCP / Gemini / 多语言（Java/Go/Kotlin）→ Google ADK
    ├── AWS / Bedrock → Strands
    ├── 多 agent 角色协作原型 → CrewAI
    ├── 主要是 RAG → LlamaIndex / Haystack
    └── 有评测集、想自动优化 prompt → DSPy
```

再加三个问题过滤：

1. **进程挂了，能不能接受从头重跑？** 不能 → 必须 durable（LangGraph / MAF / Eve / Temporal 类）。
2. **要不要人工审批？** 要 → 看 `interrupt` / HITL / approval 的原生程度。
3. **愿不愿意把 trace 交给厂商？** 不愿意 → 优先 OTel 原生、可自托管的方案。

---

## 6. 从 LangChain 迁出（或迁深）的路线

### 不要做的事

- 不要为了「框架新」重写能跑的线上系统。
- 不要把 `AgentExecutor` 直接换成另一套 `AgentExecutor`，那只是换皮。
- 不要同时引入两套编排框架。

### 推荐路线

**第 1 步：把现有系统分层**

```
业务代码
  ├── prompt / instructions（可版本化的文件）
  ├── tools（优先做成 MCP server）
  ├── orchestration（LangGraph 图或普通函数）
  └── observability（OTel / LangSmith）
```

**第 2 步：逐个替换，而不是整体重写**

- 旧 chain → `create_agent` 或普通函数
- 自建 memory → checkpointer / session
- callback 日志 → OTel span
- 自建 retry → 框架的 retry / durable 机制

**第 3 步：用一个小服务做「第二框架」试验**

选 PydanticAI（类型）或 OpenAI Agents SDK（极简）中的一个，写同一个 agent，比较：

- 代码行数
- 调试体验
- 错误信息质量
- 换模型成本
- trace 完整度

**第 4 步：再决定要不要迁**

如果现有系统 90% 的痛点是「流程不可恢复 / 审批难 / 观测差」，那换框架解决不了，应该补运行时能力；如果痛点是「抽象太重、调试像猜谜」，那换轻框架才有意义。

---

## 7. 不管选哪个，先投这三件事

### 7.1 工具层 MCP 化

把「查数据库、发邮件、搜文档、调内部 API」做成 MCP server。框架会换，MCP 不会。这是 2026 年最确定的接口层投资。

### 7.2 OpenTelemetry + 评测集

- 每个 agent run 一条 trace：模型、token、工具调用、延迟、错误
- 维护 20–50 条真实任务的 golden set
- 每次换模型/换框架/prompt 改动都跑一遍

没有评测集，你无法判断「新框架是不是更好」，只能凭感觉。

### 7.3 Durable execution 的思维

即使不用 LangGraph，也要理解：

- 每一步是否幂等
- 失败重试会不会重复扣款/重复发信
- 状态存在哪里、能不能恢复
- 人在环路中暂停几天，状态会不会烂掉

这是 agent 从 demo 到生产的分水岭。

---

## 8. 30 天验证计划

| 周 | 做什么 | 产出 |
| --- | --- | --- |
| 第 1 周 | 盘点现有 LangChain 用法；升级到 LangChain 1.x / LangGraph 1.x；替换 `AgentExecutor` | 一张「旧 API → 新 API」清单 |
| 第 2 周 | 用 PydanticAI 或 OpenAI Agents SDK 重写一个内部小 agent | 两个版本的代码量/调试体验对比 |
| 第 3 周 | 给这个 agent 加 OTel + 20 条 golden set；跑一遍 eval | 一份可复现的评测结果 |
| 第 4 周 | 选一个长时任务，试 LangGraph 的 checkpoint/interrupt（或 Eve/MAF） | 一份「能不能恢复」的结论 |

判断标准：如果第 2 周的重写没有明显更简单，说明问题不在框架；如果第 4 周的恢复测试做不下来，说明你需要的是运行时，不是新 SDK。

---

## 9. 风险与常见坑

1. **pre-1.0 的 API churn**：OpenAI Agents SDK 仍是 0.x，Claude Agent SDK 也是 0.x；PydanticAI 2.x 迭代极快。生产使用要锁版本、留升级窗口。
2. **厂商锁定换了个形式**：模型可以换，但 tracing、sandbox、hosted tools、eval 往往只能用厂商的。选之前想清楚哪些层必须可自托管。
3. **「框架旅游」**：每半年换一套，最后哪套都不熟。选一个主框架 + 一个试验框架就够了。
4. **多 agent token 爆炸**：自由对话的 crew 很容易把成本乘 10 倍；生产优先用确定性 workflow 包住 agent。
5. **文档漂移**：Mastra、PydanticAI 这类快速迭代项目，教程经常落后于当前版本。以官方 docs/llms.txt 为准。
6. **把框架当架构**：框架解决编排，不解决领域建模、权限、数据一致性。这些仍然要自己设计。
7. **AutoGen / Semantic Kernel 新项目不要再用**：AutoGen 已 archived，SK 已被 Microsoft Agent Framework 取代；旧系统按官方迁移指南走。

---

## 10. 结论

2026 年的框架格局可以概括成一句话：

> **LangChain 定义了「agent 框架」这个品类，但 2026 年的价值已经下沉到运行时（durable execution）、上移到 harness（文件/沙箱/子 agent），并向两侧扩展（类型安全、观测/eval）。**

对你的具体建议：

- **短期（1–3 个月）**：不要迁。把 LangChain 1.x + LangGraph 1.x 用对，补上 checkpoint、interrupt、OTel、eval。这四样带来的收益比换框架大。
- **中期（3–6 个月）**：用 PydanticAI 做一个新服务，建立「轻框架」对照；如果团队是 TS，直接看 Mastra。
- **长期**：把工具层 MCP 化，把评测集沉淀下来。这样无论下一波框架是什么，你都能在两周内切换。

真正会过时的不是 LangChain，而是**只会用某一层封装、不理解运行时语义**的工程师。

---

## 参考

- LangChain 1.0 发布：<https://www.langchain.com/blog/langchain-langgraph-1dot0>
- LangChain v1 文档：<https://docs.langchain.com/oss/python/releases/langchain-v1>
- LangGraph v1 文档：<https://docs.langchain.com/oss/python/releases/langgraph-v1>
- PydanticAI：<https://ai.pydantic.dev/>
- OpenAI Agents SDK：<https://openai.github.io/openai-agents-python/>
- Claude Agent SDK：<https://docs.claude.com/en/api/agent-sdk/overview>
- Google ADK：<https://adk.dev/>
- Microsoft Agent Framework 1.0：<https://devblogs.microsoft.com/agent-framework/microsoft-agent-framework-version-1-0/>
- Mastra：<https://mastra.ai/docs>
- Vercel AI SDK：<https://ai-sdk.dev/>
- Vercel Eve：<https://vercel.com/eve>
- Strands Agents：<https://strandsagents.com/>
- CrewAI：<https://docs.crewai.com/>
- LlamaIndex：<https://docs.llamaindex.ai/>
- Haystack：<https://haystack.deepset.ai/>
- DSPy：<https://dspy.ai/>
- 版本与 stars：PyPI / npm registry / GitHub API，访问于 2026-11-30

> 注：本文中的版本号和 star 数是快照；框架迭代很快，落地前请以官方最新文档为准。
