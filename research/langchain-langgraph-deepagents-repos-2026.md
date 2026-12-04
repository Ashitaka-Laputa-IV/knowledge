# LangChain / LangGraph / DeepAgents 生态的 Python 项目清单（2026-12）

## TL;DR

- 用 GitHub 搜索接口按 `topic:langgraph`、`topic:langchain`、`topic:deepagents` 等条件筛出 30 余个 Python 项目，分四类：官方基础库、生产模板、真实应用、教程仓库。
- LangGraph 已经是事实标准：绝大多数应用直接用它编排，LangChain 多作为模型/工具抽象层出现。
- DeepAgents 生态仍很新，真正落地的 Python 项目只有 `Yuxi`、`openagent`、`deepsearch-agents`、`AegisOps` 等少数几个；系统学习优先看 `datawhalechina/deepagents-in-action`。
- 选型速查：服务化看 `agent-service-toolkit`，全栈看 `full-stack-ai-agent-template`，架构参考看 `deer-flow`，中文企业场景看 `Yuxi` / `document.ai`。
- star 与推送时间为 2026-12-04 快照，会持续漂移。

## 一、官方基础库（先看这些）

| 仓库 | Stars | 框架 | 最近推送 | 说明 |
|---|---:|---|---|---|
| [langchain-ai/langchain](https://github.com/langchain-ai/langchain) | 150,379 | LangChain | 2026-12-04 | Agent 工程平台本体，Python 主包 |
| [langchain-ai/langgraph](https://github.com/langchain-ai/langgraph) | 45,812 | LangGraph | 2026-12-04 | 有状态、可恢复的 Agent 编排 |
| [langchain-ai/deepagents](https://github.com/langchain-ai/deepagents) | 31,792 | DeepAgents | 2026-12-04 | 官方「batteries-included」Agent harness |
| [langchain-ai/langchain-mcp-adapters](https://github.com/langchain-ai/langchain-mcp-adapters) | 3,636 | LangChain + MCP | 2026-09-16 | 把 MCP server 转成 LangChain 工具 |
| [langchain-ai/langgraph-swarm-py](https://github.com/langchain-ai/langgraph-swarm-py) | 1,604 | LangGraph | 2026-12-03 | 多 Agent swarm 编排 |
| [langchain-ai/react-agent](https://github.com/langchain-ai/react-agent) | 863 | LangGraph | 2026-11-26 | 官方 ReAct 模板 |
| [langchain-ai/langgraph-bigtool](https://github.com/langchain-ai/langgraph-bigtool) | 563 | LangGraph | 2026-12-03 | 工具数量很大时的检索式调用 |

## 二、开箱即用的生产模板

| 仓库 | Stars | 框架 | 最近推送 | 说明 |
|---|---:|---|---|---|
| [JoshuaC215/agent-service-toolkit](https://github.com/JoshuaC215/agent-service-toolkit) | 4,596 | LangGraph + FastAPI + Streamlit | 2026-11-29 | 最成熟的服务化脚手架，含前端与流式输出 |
| [wassim249/fastapi-langgraph-agent-production-ready-template](https://github.com/wassim249/fastapi-langgraph-agent-production-ready-template) | 2,761 | LangGraph + FastAPI | 2026-10-17 | Docker、记忆、鉴权齐全，偏后端 |
| [vstorm-co/full-stack-ai-agent-template](https://github.com/vstorm-co/full-stack-ai-agent-template) | 2,020 | LangGraph + FastAPI + Next.js | 2026-12-03 | 全栈生成器，RAG/auth/20+ 集成 |
| [aegra/aegra](https://github.com/aegra/aegra) | 1,352 | LangGraph + FastAPI + Postgres | 2026-12-03 | LangGraph Platform 的开源自托管替代 |
| [CopilotKit/OpenTag](https://github.com/CopilotKit/OpenTag) | 1,308 | LangGraph + AG-UI | 2026-12-01 | Slack/Teams 值班分诊机器人，可 fork |

## 三、真实应用（按领域）

| 仓库 | Stars | 框架 | 最近推送 | 领域 / 说明 |
|---|---:|---|---|---|
| [bytedance/deer-flow](https://github.com/bytedance/deer-flow) | 86,123 | LangChain + LangGraph | 2026-12-04 | 长程 SuperAgent（研究/编码/生成），架构参考价值最大 |
| [beenuar/AiSOC](https://github.com/beenuar/AiSOC) | 9,238 | LangGraph | 2026-12-03 | AI 安全运营中心，告警融合 + MITRE 调查 |
| [xerrors/Yuxi](https://github.com/xerrors/Yuxi) | 7,791 | LangGraph + DeepAgents | 2026-12-04 | 可私有化多租户企业 Agent 基座，RAG/知识图谱/MCP |
| [BitterSecurity/Decepticon](https://github.com/BitterSecurity/Decepticon) | 7,166 | LangChain + LangGraph | 2026-11-30 | 红队自动化渗透 Agent |
| [simonlin1212/TradingAgents-astock](https://github.com/simonlin1212/TradingAgents-astock) | 4,143 | LangGraph | 2026-10-30 | A 股多 Agent 投研，7 分析师辩论 |
| [GanymedeNil/document.ai](https://github.com/GanymedeNil/document.ai) | 3,665 | LangGraph | 2026-11-16 | 可溯源、带时效判断的企业 RAG |
| [minitap-ai/mobile-use](https://github.com/minitap-ai/mobile-use) | 3,438 | LangChain + LangGraph | 2026-11-15 | 让 Agent 操作真实 Android/iOS |
| [TNT-Likely/PanWatch](https://github.com/TNT-Likely/PanWatch) | 2,619 | LangGraph | 2026-12-03 | A 股/港股/美股盯盘与自动报告 |
| [guy-hartstein/company-research-agent](https://github.com/guy-hartstein/company-research-agent) | 2,326 | LangGraph + Tavily | 2026-11-03 | 公司深度调研多 Agent |
| [cuga-project/cuga-agent](https://github.com/cuga-project/cuga-agent) | 1,206 | LangGraph | 2026-12-04 | 企业通用 Agent harness，OpenAPI/MCP/沙箱 |
| [Pan-Chera/Multi-Agent-CAD](https://github.com/Pan-Chera/Multi-Agent-CAD) | 1,104 | LangGraph | 2026-11-04 | 文本生成 CAD 模型 |
| [Haohao-end/openagent](https://github.com/Haohao-end/openagent) | 756 | DeepAgents harness | 2026-12-04 | 垂直领域 Agent 平台，DeepAgents 采用者 |
| [didilili/deepsearch-agents](https://github.com/didilili/deepsearch-agents) | 344 | LangGraph + DeepAgents | 2026-11-06 | Deep Research 实战，RAGFlow + Tavily |
| [emma-sue/AegisOps](https://github.com/emma-sue/AegisOps) | 315 | LangGraph + Deep Agents | 2026-09-10 | 企业智能运维，含可复现实测记录 |

## 四、教程 / 学习仓库（含 DeepAgents 专项）

| 仓库 | Stars | 框架 | 最近推送 | 说明 |
|---|---:|---|---|---|
| [didilili/ai-agents-from-zero](https://github.com/didilili/ai-agents-from-zero) | 6,279 | LangChain + LangGraph + DeepAgents | 2026-11-06 | 中文系统教程 + 实战 + 面试题 |
| [datawhalechina/deepagents-in-action](https://github.com/datawhalechina/deepagents-in-action) | 3,045 | DeepAgents | 2026-11-24 | 《Deep Agents 实战》，目前最集中的 DeepAgents 教材（Notebook） |
| [neural-maze/philoagents-course](https://github.com/neural-maze/philoagents-course) | 1,558 | LangGraph | 2025-10-20 | 哲学家人格多 Agent 模拟，课程向 |
| [BrandPeng/Langchain1.0-Langgraph1.0-Learning](https://github.com/BrandPeng/Langchain1.0-Langgraph1.0-Learning) | 707 | LangChain + LangGraph | 2026-10-07 | 1.0 版本的中文学习路径 |
| [Annyfee/agent-craft](https://github.com/Annyfee/agent-craft) | 541 | LangChain + LangGraph | 2026-10-27 | 全栈实战代码 + 长文讲解 |

## 五、搜索与筛选方法

GitHub 仓库搜索（无需登录）：

- `topic:langgraph language:Python`
- `topic:langchain language:Python`
- `topic:deepagents`
- `langgraph agent in:description language:Python stars:>500`

筛选建议：

1. 先用 `language:Python` 排除同名 TS/Rust 项目。
2. 再看 `pushed_at`，高 star 但一年未更新的模板依赖多半已过时。
3. 判断是否真用目标框架，而不是只在 README 里蹭关键词——看 `pyproject.toml` / `requirements.txt` 里是否有 `langgraph`、`deepagents`。
4. DeepAgents 项目数量少，看到相关仓库优先确认它 import 的是 `deepagents` 而不是自封的「deep agent」。

## 参考

- GitHub Search API，查询时间 2026-12-04，star 数为当日快照。
- 各仓库 README 与 topics 字段，未逐个项目 clone 验证；「框架」列依据仓库描述与 topics 标注，可能与实际依赖不完全一致。
